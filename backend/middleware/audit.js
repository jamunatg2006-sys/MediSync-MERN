const AuditLog = require('../models/AuditLog');

const IMPORTANT_ACTIONS = new Set(['LOGIN', 'VIEW_PATIENT', 'ADD_CONSULTATION', 'UPDATE_PROFILE']);

const logAction = async (...args) => {
  try {
    let userId;
    let userRole;
    let userEmail;
    let action;
    let targetType = null;
    let targetId = null;
    let details = {};
    let req = null;

    if (typeof args[1] === 'string' && IMPORTANT_ACTIONS.has(args[1])) {
      const [user, requestedAction, requestedTargetId = null, request = null] = args;
      userId = user?.id || user?._id || user?.userId;
      userRole = user?.role;
      userEmail = user?.email || '';
      action = requestedAction;
      targetId = requestedTargetId;
      req = request;
    } else {
      [userId, userRole, userEmail, action, targetType = null, targetId = null, details = {}, req = null] = args;
    }

    if (!IMPORTANT_ACTIONS.has(action) || !userId || !userRole) return;

    const auditLog = new AuditLog({
      userId,
      userRole,
      userEmail,
      action,
      targetType,
      targetId,
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress || null,
      userAgent: req?.headers?.['user-agent'] || null,
      timestamp: new Date()
    });
    
    await auditLog.save();
  } catch (error) {
    console.error('Audit log error:', error);
  }
};

const auditMiddleware = (action, getTargetType = null, getTargetId = null) => {
  return async (req, res, next) => {
    const originalJson = res.json;
    
    res.json = function(data) {
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        const targetType = getTargetType ? getTargetType(req, data) : null;
        const targetId = getTargetId ? getTargetId(req, data) : null;
        
        logAction(
          req.user.id,
          req.user.role,
          req.user.email,
          action,
          targetType,
          targetId,
          { method: req.method, url: req.url, body: req.body },
          req
        );
      }
      originalJson.call(this, data);
    };
    
    next();
  };
};

module.exports = { logAction, auditMiddleware };
