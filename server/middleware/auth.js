const jwt = require('jsonwebtoken');
const { User, Organization, AuditLog } = require('../models');

const ROLE_DEFAULT_PERMISSIONS = {
  'Super Admin': ['*'],
  'Organization Owner': ['*'],
  'Organization Admin': ['*'],
  'Department Manager': ['dashboard:read', 'hrm:read', 'projects:manage', 'communication:manage', 'analytics:read', 'ai:read'],
  'HR Manager': ['dashboard:read', 'hrm:manage', 'documents:manage', 'communication:manage', 'ai:read'],
  'Accountant': ['dashboard:read', 'finance:manage', 'sales:read', 'procurement:read', 'analytics:read', 'ai:read'],
  'Sales Manager': ['dashboard:read', 'crm:manage', 'sales:manage', 'marketing:manage', 'analytics:read', 'ai:read'],
  'Inventory Manager': ['dashboard:read', 'inventory:manage', 'procurement:manage', 'manufacturing:manage', 'ai:read'],
  'Employee': ['dashboard:read', 'projects:read', 'communication:read', 'support:read', 'hrm:read'],
  'Customer / External User': ['support:manage', 'sales:read'],
};

function signAccessToken(user, organizationId, role) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      name: user.fullName,
      orgId: organizationId.toString(),
      role,
    },
    process.env.JWT_ACCESS_SECRET || 'nexora_dev_secret',
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '12h' }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), type: 'refresh' },
    process.env.JWT_REFRESH_SECRET || 'nexora_refresh_secret',
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
}

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : req.cookies?.nexora_access_token;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please sign in to NEXORA.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'nexora_dev_secret');
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User session invalid or expired.' });
    }

    // Determine active tenant organization (header override allowed only if user is a verified member!)
    const requestedOrgId = req.headers['x-organization-id'] || decoded.orgId || user.activeOrganizationId?.toString();
    const membership = user.memberships.find(
      (m) => m.organizationId.toString() === requestedOrgId && m.status === 'active'
    );

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: 'Tenant Isolation Violation: You do not belong to the requested organization.',
      });
    }

    const organization = await Organization.findById(membership.organizationId);
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization workspace not found.' });
    }

    req.user = user;
    req.organization = organization;
    req.organizationId = organization._id;
    req.userRole = membership.role;
    req.userPermissions =
      membership.permissions?.length > 0
        ? membership.permissions
        : ROLE_DEFAULT_PERMISSIONS[membership.role] || ['dashboard:read'];

    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
}

function authorize(requiredModule, action = 'read') {
  return (req, res, next) => {
    const perms = req.userPermissions || [];
    if (
      perms.includes('*') ||
      perms.includes(`${requiredModule}:*`) ||
      perms.includes(`${requiredModule}:manage`) ||
      perms.includes(`${requiredModule}:${action}`) ||
      (action === 'read' && perms.some((p) => p.startsWith(`${requiredModule}:`)))
    ) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: `Access Denied: Role '${req.userRole}' lacks '${requiredModule}:${action}' permission.`,
    });
  };
}

async function logAudit(req, action, moduleName, entityId = '', details = '') {
  try {
    if (!req.organizationId) return;
    await AuditLog.create({
      organizationId: req.organizationId,
      actorId: req.user?._id,
      actorName: req.user?.fullName || 'System',
      actorRole: req.userRole || 'System',
      action,
      module: moduleName,
      entityId: String(entityId),
      details,
      ipAddress: req.ip || '127.0.0.1',
    });
  } catch (_) {
    // Non-blocking audit logger
  }
}

module.exports = {
  ROLE_DEFAULT_PERMISSIONS,
  signAccessToken,
  signRefreshToken,
  authenticate,
  authorize,
  logAudit,
};
