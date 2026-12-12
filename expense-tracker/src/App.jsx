import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/blogs';
const MAX_WORDS = 1000;

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function getEmbedUrl(url) {
  if (!url) return '';
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  return url;
}

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Form states
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [formError, setFormError] = useState('');

  // View Modal state
  const [selectedBlog, setSelectedBlog] = useState(null);

  const fetchBlogs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(API_URL);
      setBlogs(res.data.reverse());
    } catch (err) {
      setError('Failed to fetch blogs. Make sure JSON Server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const wordCount = countWords(content);

  const handleContentChange = (e) => {
    const val = e.target.value;
    if (countWords(val) <= MAX_WORDS) {
      setContent(val);
      setFormError('');
    } else {
      setFormError(`Maximum limit of ${MAX_WORDS} words reached!`);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAuthor('');
    setContent('');
    setImageUrl('');
    setVideoUrl('');
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setFormError('Title and content are required.');
      return;
    }
    if (wordCount > MAX_WORDS) {
      setFormError(`Content cannot exceed ${MAX_WORDS} words.`);
      return;
    }

    const blogPayload = {
      title: title.trim(),
      author: author.trim() || 'Anonymous',
      content: content.trim(),
      imageUrl: imageUrl.trim(),
      videoUrl: videoUrl.trim(),
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    try {
      setError('');
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, blogPayload);
      } else {
        await axios.post(API_URL, blogPayload);
      }
      resetForm();
      fetchBlogs();
    } catch (err) {
      setError('Failed to save blog. Check if JSON Server is running.');
    }
  };

  const handleEdit = (blog) => {
    setEditingId(blog.id);
    setTitle(blog.title);
    setAuthor(blog.author);
    setContent(blog.content);
    setImageUrl(blog.imageUrl || '');
    setVideoUrl(blog.videoUrl || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    try {
      setError('');
      await axios.delete(`${API_URL}/${id}`);
      if (selectedBlog?.id === id) setSelectedBlog(null);
      fetchBlogs();
    } catch (err) {
      setError('Failed to delete blog.');
    }
  };

  const filteredBlogs = blogs.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.content.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="blog-container">
      <header className="blog-header">
        <h1>React CRUD Blog App</h1>
        <p>Create, View, Edit, Delete & Search blogs powered by Axios & JSON Server</p>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={fetchBlogs}>Retry</button>
        </div>
      )}

      <div className="blog-layout">
        {/* Add / Edit Form */}
        <section className="form-section">
          <h2>{editingId ? 'Edit Blog Post' : 'Create New Blog'}</h2>
          <form onSubmit={handleSubmit}>
            <label>Blog Title</label>
            <input
              type="text"
              placeholder="Enter blog title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label>Author Name</label>
            <input
              type="text"
              placeholder="Your name..."
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />

            <label>Image URL (Optional)</label>
            <input
              type="url"
              placeholder="https://example.com/image.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />

            <label>Video URL (Optional - YouTube or MP4)</label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />

            <div className="label-row">
              <label>Content (Max {MAX_WORDS} words)</label>
              <span className={wordCount >= MAX_WORDS ? 'word-limit-hit' : 'word-count'}>
                {wordCount} / {MAX_WORDS} words
              </span>
            </div>
            <textarea
              rows="6"
              placeholder="Write your blog content here..."
              value={content}
              onChange={handleContentChange}
              required
            />

            {formError && <p className="form-error">{formError}</p>}

            <div className="form-actions">
              <button type="submit" className="btn primary-btn">
                {editingId ? 'Update Blog' : 'Publish Blog'}
              </button>
              {editingId && (
                <button type="button" className="btn cancel-btn" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Blog List & Search */}
        <section className="list-section">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search blogs by keyword, title, or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="status-box">
              <div className="spinner"></div>
              <p>Loading blogs...</p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="status-box">
              <p>No blogs available. Create a new blog post or try another search keyword.</p>
            </div>
          ) : (
            <div className="blog-grid">
              {filteredBlogs.map((blog) => (
                <article key={blog.id} className="blog-card">
                  {blog.imageUrl && (
                    <img src={blog.imageUrl} alt={blog.title} className="blog-thumb" />
                  )}
                  <div className="blog-body">
                    <h3>{blog.title}</h3>
                    <p className="blog-meta">
                      By <strong>{blog.author}</strong> • {blog.createdAt}
                    </p>
                    <p className="blog-snippet">
                      {blog.content.length > 130
                        ? blog.content.slice(0, 130) + '...'
                        : blog.content}
                    </p>
                    <div className="card-actions">
                      <button className="btn view-btn" onClick={() => setSelectedBlog(blog)}>
                        View
                      </button>
                      <button className="btn edit-btn" onClick={() => handleEdit(blog)}>
                        Edit
                      </button>
                      <button className="btn delete-btn" onClick={() => handleDelete(blog.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* View Blog Modal */}
      {selectedBlog && (
        <div className="modal-overlay" onClick={() => setSelectedBlog(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedBlog(null)}>
              ✕
            </button>
            <h2>{selectedBlog.title}</h2>
            <p className="blog-meta">
              By <strong>{selectedBlog.author}</strong> • {selectedBlog.createdAt} •{' '}
              {countWords(selectedBlog.content)} words
            </p>

            {selectedBlog.imageUrl && (
              <img src={selectedBlog.imageUrl} alt={selectedBlog.title} className="modal-img" />
            )}

            {selectedBlog.videoUrl && (
              <div className="modal-video">
                {selectedBlog.videoUrl.includes('youtube') ||
                selectedBlog.videoUrl.includes('youtu.be') ? (
                  <iframe
                    src={getEmbedUrl(selectedBlog.videoUrl)}
                    title="Blog Video"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <video controls src={selectedBlog.videoUrl}></video>
                )}
              </div>
            )}

            <p className="modal-text">{selectedBlog.content}</p>
          </div>
        </div>
      )}
    </div>
  );
}