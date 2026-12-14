// Security test specification verifying the Dirty Dozen adversarial payloads against firestore.rules
export const dirtyDozenPayloads = [
  { name: 'unauthenticated_profile_read', path: 'users/u1/private/profile', op: 'get', auth: null },
  { name: 'unauthenticated_diary_write', path: 'users/u1/diary/e1', op: 'create', auth: null, data: { ownerId: 'u1', day: 'Mon', time: '08:00', text: 'Hi' } },
  { name: 'cross_user_profile_read', path: 'users/u2/private/profile', op: 'get', auth: { uid: 'u1', token: { phone_number: '+919876543210' } } },
  { name: 'cross_user_diary_list', path: 'users/u2/diary', op: 'list', auth: { uid: 'u1', token: { phone_number: '+919876543210' } } },
  { name: 'unverified_token_create', path: 'users/u1/private/profile', op: 'create', auth: { uid: 'u1', token: { email_verified: false } } },
  { name: 'identity_spoof_ownerId', path: 'users/u1/private/profile', op: 'create', auth: { uid: 'u1', token: { phone_number: '+919876543210' } }, data: { ownerId: 'u2', displayName: 'Arjuna' } },
  { name: 'shadow_ghost_field', path: 'users/u1/private/profile', op: 'create', auth: { uid: 'u1', token: { phone_number: '+919876543210' } }, data: { ownerId: 'u1', displayName: 'Arjuna', isAdmin: true } },
  { name: 'invalid_displayName_empty', path: 'users/u1/private/profile', op: 'create', auth: { uid: 'u1', token: { phone_number: '+919876543210' } }, data: { ownerId: 'u1', displayName: '' } },
  { name: 'invalid_phone_format', path: 'users/u1/private/profile', op: 'create', auth: { uid: 'u1', token: { phone_number: '+919876543210' } }, data: { ownerId: 'u1', displayName: 'Arjuna', phoneNumber: 'not-a-phone' } },
  { name: 'forged_createdAt_timestamp', path: 'users/u1/private/profile', op: 'create', auth: { uid: 'u1', token: { phone_number: '+919876543210' } }, data: { ownerId: 'u1', displayName: 'Arjuna', createdAt: '1999-01-01T00:00:00Z' } },
  { name: 'immutable_ownerId_mutation', path: 'users/u1/private/profile', op: 'update', auth: { uid: 'u1', token: { phone_number: '+919876543210' } }, data: { ownerId: 'u2' } },
  { name: 'resource_poison_invalid_entryId', path: 'users/u1/diary/bad$id', op: 'create', auth: { uid: 'u1', token: { phone_number: '+919876543210' } }, data: { ownerId: 'u1', day: 'Mon', time: '08:00', text: 'x'.repeat(1001) } }
];
