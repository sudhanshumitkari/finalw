app.get('/api/auth', (req, res) => {
    const sessionId = req.headers['x-session-id'];
    
    if (!sessionId || !validSessions.includes(sessionId)) {
        return res.json({ success: false });
    }

    res.json({ success: true });
});
