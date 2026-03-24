import express from 'express';
import pkg from 'body-parser';
const { json } = pkg;

const app = express();
const PORT = process.env.PORT || 3000;

// Use body-parser middleware
app.use(json());

app.post('/nutrition', (req, res) => {
    console.log('Received nutrition data:', req.body);
    // Here you can process the data, save it, etc.
    res.status(200).json({ message: 'Nutrition data received successfully!' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});