const db = require("../db/connection");
const {
  findByEmailOrPhone,
  findClusterByPrimaryId,
  findById,
  createContact,
  makeSecondary,
  findSecondariesByPrimaryId,
} = require("../models/contactModel");


 // Walk up the linkedId chain to find the root primary id.
 
function resolvePrimaryId(contact) {
  if (contact.linkPrecedence === "primary") return contact.id;
  const parent = findById(contact.linkedId);
  if (!parent) return contact.id;
  return resolvePrimaryId(parent);
}

/**
 * Build the final response object.
 * Primary email/phone always appear first in their arrays.
 */
function buildConsolidatedContact(primary, allContacts) {
  const emailSet = new Set();
  const phoneSet = new Set();
  const secondaryIds = [];

  // Primary values first
  if (primary.email) emailSet.add(primary.email);
  if (primary.phoneNumber) phoneSet.add(primary.phoneNumber);

  for (const contact of allContacts) {
    if (contact.id === primary.id) continue;
    secondaryIds.push(contact.id);
    if (contact.email) emailSet.add(contact.email);
    if (contact.phoneNumber) phoneSet.add(contact.phoneNumber);
  }

  return {
    primaryContatctId: primary.id, 
    emails: [...emailSet],
    phoneNumbers: [...phoneSet],
    secondaryContactIds: secondaryIds,
  };
}

//  Main service function

const identifyContact = db.transaction((email, phoneNumber) => {

  // Step 1 – find all contacts matching either value
  const matches = findByEmailOrPhone(email, phoneNumber);

  // Case A – no matches: brand new customer
  if (matches.length === 0) {
    const newContact = createContact({
      email,
      phoneNumber,
      linkedId: null,
      linkPrecedence: "primary",
    });
    return buildConsolidatedContact(newContact, [newContact]);
  }

  // Step 2 – find the distinct primary clusters these matches belong to
  const primaryIdSet = new Set(matches.map(resolvePrimaryId));

  // Case B – all matches belong to ONE cluster
  if (primaryIdSet.size === 1) {
    const primaryId = [...primaryIdSet][0];
    const primary = findById(primaryId);
    const cluster = findClusterByPrimaryId(primaryId);

    const clusterEmails = new Set(cluster.map((c) => c.email).filter(Boolean));
    const clusterPhones = new Set(cluster.map((c) => c.phoneNumber).filter(Boolean));

    const hasNewEmail = email && !clusterEmails.has(email);
    const hasNewPhone = phoneNumber && !clusterPhones.has(phoneNumber);

    if (hasNewEmail || hasNewPhone) {
      // New info found – add a secondary contact
      createContact({
        email,
        phoneNumber,
        linkedId: primaryId,
        linkPrecedence: "secondary",
      });
      const updatedCluster = findClusterByPrimaryId(primaryId);
      return buildConsolidatedContact(primary, updatedCluster);
    }

    // Nothing new – return existing cluster
    return buildConsolidatedContact(primary, cluster);
  }

  // Case C – matches span TWO separate clusters: merge them
  // Older primary (earlier createdAt) stays primary
  const [olderPrimary, newerPrimary] = [...primaryIdSet]
    .map((id) => findById(id))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  // Demote the newer primary
  makeSecondary(newerPrimary.id, olderPrimary.id);

  // Re-link all of newer primary's children to the older primary
  const orphans = findSecondariesByPrimaryId(newerPrimary.id);
  for (const orphan of orphans) {
    makeSecondary(orphan.id, olderPrimary.id);
  }

  const mergedCluster = findClusterByPrimaryId(olderPrimary.id);
  return buildConsolidatedContact(olderPrimary, mergedCluster);
});

module.exports = { identifyContact };