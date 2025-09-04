import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import { env } from '../config/index.js';
import { User } from '../models/mongo/User.js';

if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_CALLBACK_URL) {
    passport.use(
        new GoogleStrategy(
            {
                clientID: env.GOOGLE_CLIENT_ID,
                clientSecret: env.GOOGLE_CLIENT_SECRET,
                callbackURL: env.GOOGLE_CALLBACK_URL,
            },
            async (_accessToken, _refreshToken, profile: Profile, done) => {
                try {
                    const email = profile.emails?.[0]?.value;
                    if (!email) return done(new Error('No email from Google'), undefined);
                    let user = await User.findOne({ email });
                    if (!user) {
                        user = await User.create({
                            email,
                            password: Math.random().toString(36).slice(2),
                            name: profile.displayName || 'Google User',
                            role: 'user',
                            googleId: profile.id,
                        });
                    }
                    return done(null, { id: user._id.toString(), role: user.role });
                } catch (e) {
                    return done(e as any, undefined);
                }
            }
        )
    );
}

passport.serializeUser((user: any, done) => done(null, { id: user._id.toString(), role: user.role }));
passport.deserializeUser(async (obj: any, done) => done(null, obj));

export default passport;
