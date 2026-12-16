import express from 'express';
import { AccessToken } from 'livekit-server-sdk';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.LIVEKIT_API_KEY || 'devkey';
const API_SECRET = process.env.LIVEKIT_API_SECRET || 'secret';
const LIVEKIT_URL = process.env.LIVEKIT_URL || 'http://localhost:7880';

app.get('/api/voice-agent', async (req, res) => {
    try {
        const roomName = req.query.room || 'default-room';
        const participantName = req.query.participant || 'user-' + Math.floor(Math.random() * 1000);

        const at = new AccessToken(API_KEY, API_SECRET, {
            identity: participantName,
        });

        at.addGrant({
            roomJoin: true,
            room: roomName,
            canPublish: true,
            canSubscribe: true,
        });

        const token = await at.toJwt();

        res.json({
            serverUrl: LIVEKIT_URL,
            participantToken: token,
        });
    } catch (error) {
        console.error('Error generating token:', error);
        res.status(500).json({ error: 'Failed to generate token' });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Local token server running at http://localhost:${PORT}`);
    console.log(`LiveKit URL: ${LIVEKIT_URL}`);
});
