/**
 * Strips sensitive fields like passwordHash from user object
 * @param {Object} user 
 */
export const toUserResponse = (user) => {
  if (!user) return null;
  const { passwordHash, deletedAt, deletedBy, ...safeUser } = user;
  
  if (safeUser.role && safeUser.role.rolePermissions) {
    // Flatten permissions array
    safeUser.permissions = safeUser.role.rolePermissions.map(rp => rp.permission.name);
    delete safeUser.role.rolePermissions;
  }
  
  return safeUser;
};
