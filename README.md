# Profit11 — AWS S3 & MongoDB Blog Posting Panel

A full-stack web application and **Blog Posting Admin Panel** built with **Node.js**, **Express**, **MongoDB**, and **AWS S3**, configured for deployment on **Vercel**. It powers the Profit11 website along with an authenticated admin portal for creating, editing, and deleting rich blog posts with cloud-hosted images.

---

## Key Features

### Blog Posting Panel (Admin Portal)
- **JWT-Authenticated Admin Access**: Secure login via `public/login.html` (`POST /api/admin/login`) leading to `public/adminportal.html`.
- **Rich Blog Creation & Editing**: Create, list, update, and delete blog posts with:
  - Main cover image
  - Title, main content, and author
  - Dynamic `additionalContent` blocks (`title`, `heading`, `paragraph`, `image`)
  - Embedded `newsItems` (`title`, `link`, `date`)
- **Server-Rendered Blog Pages & SEO**: Individual blog pages served at `/blog/:id` along with dynamic `/sitemap.xml` and `/robots.txt`.

### AWS S3 Media Storage
- Uses **AWS SDK v3** (`@aws-sdk/client-s3`) with `multer` and `multer-s3` (`api/index.js`, `api/config/s3.js`, `api/routes/blogRoutes.js`).
- **Automatic Upload**: Main blog images and `additionalImages` are uploaded directly to the configured S3 bucket.
- **Automatic Cleanup**: Replacing an image during blog update (`PUT /api/blogs/:id`) or deleting a blog (`DELETE /api/blogs/:id`) automatically removes the associated objects from AWS S3 via `DeleteObjectCommand`.

### MongoDB Database
- Uses **MongoDB** & **Mongoose** (`api/index.js`, `api/config/db.js`).
- Connects to the `admincredential` database:
  - `login` collection (`Admin` model) — stores admin credentials for portal authentication.
  - `blogs` collection (`Blog` model) — stores blog posts, `additionalContent` arrays, `newsItems`, and timestamps.

---

## Tech Stack

- **Backend**: Node.js (`>=18.0.0`), Express.js
- **Database**: MongoDB, Mongoose
- **Cloud Storage**: AWS S3 (`@aws-sdk/client-s3`, `multer`, `multer-s3`)
- **Authentication**: JSON Web Tokens (`jsonwebtoken`)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (`public/`)
- **Deployment**: Vercel (`vercel.json`)

---

## Project Structure

```text
finalw/
├── api/
│   ├── config/
│   │   ├── db.js            # MongoDB connection & retry logic
│   │   └── s3.js            # AWS S3 client & Multer-S3 upload config
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── models/
│   │   ├── Admin.js         # Admin schema (login collection)
│   │   └── blogs.js         # Blog schema with slug, additionalContent & newsItems
│   ├── routes/
│   │   ├── adminRoutes.js   # Admin login route
│   │   └── blogRoutes.js    # Modular blog & news CRUD routes with S3
│   └── index.js             # Main Express server, MongoDB, S3 & page routes
├── public/
│   ├── adminportal.html     # Blog Posting Admin Panel UI
│   ├── login.html           # Admin login page
│   ├── blogs.html           # Public blogs listing page
│   ├── index.html           # Main landing page
│   ├── css/                 # Stylesheets
│   └── js/                  # Client-side scripts
├── package.json
└── vercel.json              # Vercel build & routing configuration
```

---

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# MongoDB
MONGO_URI=your_mongodb_connection_string

# Authentication
JWT_SECRET=your_jwt_secret_key

# AWS S3
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_BUCKET_NAME=your_s3_bucket_name
AWS_REGION=your_aws_region

# Optional / Additional Services
NEWS_API_KEY=your_news_api_key
US_API_KEY=your_us_news_api_key
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

> **Note:** Never commit `.env` to version control. Ensure your S3 bucket permissions/CORS policy allow public read access for uploaded blog images if served directly via S3 URLs.

---

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/sudhanshumitkari/finalw.git
   cd finalw
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure `.env`**
   Add your `MONGO_URI`, `JWT_SECRET`, and `AWS_*` credentials as shown above.

4. **Run the server**
   - Development (with `nodemon`):
     ```bash
     npm run dev
     ```
   - Production:
     ```bash
     npm start
     ```

5. **Access the Blog Posting Panel**
   - Open `/login.html` to sign in as an admin.
   - Once authenticated, you will be redirected to `/adminportal.html` to create, edit, and delete blog posts.

---

## API Endpoints

### Admin
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/admin/login` | Authenticate admin and return a JWT token |
| `GET` | `/api/admin/dashboard` | Protected route verifying admin JWT token |

### Blogs (MongoDB + AWS S3)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/blogs` | Fetch all blogs sorted by newest first |
| `POST` | `/api/blogs` | Upload main/additional images to AWS S3 and save blog to MongoDB |
| `PUT` | `/api/blogs/:id` | Update blog content, replace S3 images (deletes old S3 objects), and save |
| `DELETE` | `/api/blogs/:id` | Delete blog from MongoDB and remove associated images from AWS S3 |
| `GET` | `/blog/:id` | Render individual blog page |

---

## Deployment

This repository includes `vercel.json` configured for `@vercel/node` (`api/**/*.js`) and `@vercel/static` (`public/**/*`). Add all required environment variables (`MONGO_URI`, `JWT_SECRET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET_NAME`, `AWS_REGION`, etc.) in your Vercel project settings before deploying.
