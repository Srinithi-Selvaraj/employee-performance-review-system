const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'reviews.json');

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Homepage - Dashboard
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Add review page
app.get('/add-review', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'add-review.html'));
});

// View reviews page
app.get('/view-reviews', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'view-reviews.html'));
});

// Submit new review
app.post('/submit-review', (req, res) => {
    const { name, department, rating, feedback } = req.body;
    if (!name || !department || !rating || !feedback) return res.status(400).send("All fields required");

    const review = { id: Date.now(), name, department, rating: Number(rating), feedback };

    let reviews = [];
    if (fs.existsSync(DATA_FILE)) {
        reviews = JSON.parse(fs.readFileSync(DATA_FILE));
    }

    reviews.push(review);
    fs.writeFileSync(DATA_FILE, JSON.stringify(reviews, null, 2));
    res.redirect('/view-reviews');
});

// Get all reviews
app.get('/api/reviews', (req, res) => {
    if (fs.existsSync(DATA_FILE)) {
        const reviews = JSON.parse(fs.readFileSync(DATA_FILE));
        return res.json(reviews);
    }
    res.json([]);
});

// Get chart data (average ratings by department)
app.get('/api/chart-data', (req, res) => {
    if (!fs.existsSync(DATA_FILE)) return res.json({});

    const reviews = JSON.parse(fs.readFileSync(DATA_FILE));
    const departments = {};

    reviews.forEach(r => {
        if (!departments[r.department]) departments[r.department] = [];
        departments[r.department].push(r.rating);
    });

    const labels = Object.keys(departments);
    const averages = labels.map(dep => {
        const ratings = departments[dep];
        return ratings.reduce((a, b) => a + b, 0) / ratings.length;
    });

    res.json({ labels, averages });
});

// Delete review
app.delete('/api/reviews/:id', (req, res) => {
    const id = parseInt(req.params.id);
    if (!fs.existsSync(DATA_FILE)) return res.status(404).send("No reviews found");

    let reviews = JSON.parse(fs.readFileSync(DATA_FILE));
    reviews = reviews.filter(r => r.id !== id);
    fs.writeFileSync(DATA_FILE, JSON.stringify(reviews, null, 2));
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
