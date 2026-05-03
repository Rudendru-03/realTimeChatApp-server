const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const RefreshToken = require("../models/refreshToken");
const {
    createJti,
    signAccessToken,
    signRefreshToken,
    persistRefreshToken,
    setRefreshCookie,
    rotateRefreshToken,
    hashToken
} = require('../utils/tokens');

exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const exitsingUser = await User.findOne({ email });

        if (exitsingUser) {
            return res.status(400).json({ message: "User already exits" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword
        });
        await newUser.save();
        res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
        res.status(500).json({ message: "Internal server error" })
    }

};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const accessToken = signAccessToken(user);

        const jti = createJti();
        const refreshToken = signRefreshToken(user, jti);

        await persistRefreshToken({
            user,
            refreshToken,
            jti,
            ip: req.ip,
            userAgent: req.headers['user-agent'] || ''
        });

        setRefreshCookie(res, refreshToken);

        res.json({ accessToken });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
}

exports.refresh = async (req, res0) => {
    try {
        const token = req.cookies?.refresh_token;
        if (!token) return res.status(401).json({ message: 'No refresh token' });

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
        } catch (err) {
            return res.status(401).json({ message: 'Invalid or expired refresh token' });
        }

        const tokenHash = hashToken(token);
        const doc = await RefreshToken.findOne({ tokenHash, jti: decoded.jti }).populate('user');

        if (!doc) {
            return res.status(401).json({ message: 'Refresh token not recognized' });
        }
        if (doc.revokedAt) {
            return res.status(401).json({ message: 'Refresh token revoked' });
        }
        if (doc.expiresAt < new Date()) {
            return res.status(401).json({ message: 'Refresh token expired' });
        }

        const result = await rotateRefreshToken(doc, doc.user, req, res);
        return res.json({ accessToken: result.accessToken });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
}

exports.logout = async (req, res) => {
    try {
        const token = req.cookies?.refresh_token;
        if (token) {
            const tokenHash = hashToken(token);
            const doc = await RefreshToken.findOne({ tokenHash });
            if (doc && !doc.revokedAt) {
                doc.revokedAt = new Date();
                await doc.save();
            }
        }
        res.clearCookie('refresh_token', { path: '/api/auth/refresh' });
        res.json({ message: 'Logged out' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
}