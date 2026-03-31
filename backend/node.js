const axios = require("axios");

app.post("/predict", async (req, res) => {
    try {
        const response = await axios.post(
            "http://localhost:5001/predict",
            req.body
        );

        res.json(response.data);
    } catch (err) {
        console.log(err);
        res.status(500).send("Error");
    }
});