import passport from 'passport';

export const authenticate = (req, res, next) => {
    passport.authenticate('jwt', { session: false }, (err, user, info) => {
        if (err) return res.status(500).json({ message: 'Error authenticating', error: err.message });
        if (!user) return res.status(401).json({ message: 'Unauthorized', info: info?.message });

        req.user = user;
        next();
    })(req, res, next);
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes('admin')) roles.push('admin');

        if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
        if (roles.includes(req.user.role)) return next();

        return res.status(403).json({ message: 'You don\'t have permission to perform this action' });
    };
};