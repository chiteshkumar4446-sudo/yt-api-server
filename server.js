const express = require('express');
const cors = require('cors');
const ytdl = require('@distube/ytdl-core');

const app = express();
app.use(cors());

// Route 1: Sirf 720p tak ki quality fetch karna
app.get('/api/info', async (req, res) => {
    try {
        const url = req.query.url;
        if (!ytdl.validateURL(url)) {
            return res.status(400).json({ error: "Invalid YouTube URL" });
        }

        const info = await ytdl.getInfo(url);
        
        // Sirf wo format jisme video aur audio dono ho
        const formats = ytdl.filterFormats(info.formats, 'videoandaudio');

        const uniqueFormats = [];
        const qualities = new Set();
        // Allowed qualities ki list (720p se upar block kar diya)
        const allowedQualities = ['144p', '240p', '360p', '480p', '720p'];
        
        formats.forEach(f => {
            if (f.qualityLabel && allowedQualities.includes(f.qualityLabel) && !qualities.has(f.qualityLabel)) {
                qualities.add(f.qualityLabel);
                uniqueFormats.push({ quality: f.qualityLabel, itag: f.itag });
            }
        });

        res.json({
            title: info.videoDetails.title,
            thumbnail: info.videoDetails.thumbnails[0].url,
            formats: uniqueFormats
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server Error: Video info fetch nahi ho payi." });
    }
});

// Route 2: Video Download Route
app.get('/api/download', async (req, res) => {
    try {
        const url = req.query.url;
        const itag = req.query.itag;
        
        const info = await ytdl.getInfo(url);
        const title = info.videoDetails.title.replace(/[^\w\s]/gi, ''); 

        res.header('Content-Disposition', `attachment; filename="${title}.mp4"`);
        
        ytdl(url, { filter: format => format.itag == itag }).pipe(res);
    } catch (error) {
        res.status(500).send("Download failed");
    }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
              
