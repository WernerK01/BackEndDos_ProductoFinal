import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { userService } from '../services/UserService.js';
import { jwtSecret } from '../utils/index.js';

const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: jwtSecret
};

passport.use('jwt', new JwtStrategy(opts, async (jwt_payload, done) => {
    try {
        const users = await userService.getUserByID(jwt_payload.id);
        if (users && users.length === 0) return done(null, false);

        return done(null, users[0]);
    } catch (error) {
        return done(error, false);
    }
}));

export default passport;