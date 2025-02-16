const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema({
  title: String,
  content: String,
  imageUrl: String,
  additionalContent: [
    {
      type: { type: String },
      value: String
    }
  ],
  newsItems: [
    {
      title: String,
      link: String,
      date: Date
    }
  ]
});

const blog = mongoose.model("blog", blogSchema);
module.exports = blog;
