import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { LogOut, BookOpen, UserCircle, Users, Upload, PlusCircle } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [authors, setAuthors] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Form states
  const [newAuthor, setNewAuthor] = useState({ name: '', bio: '' });
  const [newBook, setNewBook] = useState({ title: '', description: '', publishedYear: '', authorId: '' });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [meData, authorsData, booksData] = await Promise.all([
        api.get('/auth/me'),
        api.get('/authors'),
        api.get('/books')
      ]);
      setUser(meData.user);
      setAuthors(authorsData.authors || []);
      setBooks(booksData.books || []);
    } catch (err) {
      console.error(err);
      if (err.message.includes('No token provided') || err.message.includes('Invalid token')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleAddAuthor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/authors', newAuthor);
      setNewAuthor({ name: '', bio: '' });
      fetchData(); // Refresh list
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await api.post('/books', {
        ...newBook,
        publishedYear: parseInt(newBook.publishedYear, 10),
        authorId: parseInt(newBook.authorId, 10)
      });
      setNewBook({ title: '', description: '', publishedYear: '', authorId: '' });
      fetchData(); // Refresh list
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUploadImage = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    try {
      const res = await api.upload('/upload', uploadFile);
      setUploadResult(res);
      setUploadFile(null);
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <div className="app-container text-center mt-4">Loading dashboard...</div>;
  }

  return (
    <div className="app-container">
      <nav className="navbar animate-fade-in">
        <div className="navbar-brand flex items-center gap-2">
          <BookOpen /> Library Admin
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <UserCircle size={20} />
            {user?.username} ({user?.role})
          </div>
          <button onClick={handleLogout} className="btn btn-secondary">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      {/* Main Lists */}
      <div className="grid-cards animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Users size={24} style={{ color: 'var(--accent-color)' }} />
            <h2>Authors</h2>
          </div>
          {authors.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>No authors found.</p>
          ) : (
            <ul style={{ listStyle: 'none', maxHeight: '300px', overflowY: 'auto' }}>
              {authors.map(author => (
                <li key={author.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--glass-border)' }}>
                  <strong>{author.name}</strong>
                  {author.bio && <p style={{ fontSize: '0.875rem', margin: 0 }}>{author.bio}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen size={24} style={{ color: 'var(--accent-color)' }} />
            <h2>Books</h2>
          </div>
          {books.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>No books found.</p>
          ) : (
            <ul style={{ listStyle: 'none', maxHeight: '300px', overflowY: 'auto' }}>
              {books.map(book => (
                <li key={book.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--glass-border)' }}>
                  <strong>{book.title}</strong> 
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>
                    ({book.publishedYear})
                  </span>
                  {book.description && <p style={{ fontSize: '0.875rem', margin: 0 }}>{book.description}</p>}
                  <p style={{ fontSize: '0.75rem', color: 'var(--accent-color)', margin: 0 }}>By: {book.author?.name}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Action Forms */}
      <div className="grid-cards animate-fade-in" style={{ animationDelay: '0.2s' }}>
        
        {/* Create Author */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <PlusCircle size={20} style={{ color: 'var(--accent-color)' }} />
            <h3>Add New Author</h3>
          </div>
          <form onSubmit={handleAddAuthor}>
            <div className="input-group">
              <label>Name</label>
              <input type="text" value={newAuthor.name} onChange={e => setNewAuthor({...newAuthor, name: e.target.value})} required />
            </div>
            <div className="input-group">
              <label>Bio</label>
              <textarea value={newAuthor.bio} onChange={e => setNewAuthor({...newAuthor, bio: e.target.value})} rows="2" />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Author</button>
          </form>
        </div>

        {/* Create Book */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <PlusCircle size={20} style={{ color: 'var(--accent-color)' }} />
            <h3>Add New Book</h3>
          </div>
          <form onSubmit={handleAddBook}>
            <div className="input-group" style={{ marginBottom: '0.5rem' }}>
              <label>Title</label>
              <input type="text" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} required />
            </div>
            <div className="input-group" style={{ marginBottom: '0.5rem' }}>
              <label>Author</label>
              <select value={newBook.authorId} onChange={e => setNewBook({...newBook, authorId: e.target.value})} required>
                <option value="" disabled>Select Author</option>
                {authors.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div className="input-group" style={{ marginBottom: '0.5rem' }}>
              <label>Published Year</label>
              <input type="number" value={newBook.publishedYear} onChange={e => setNewBook({...newBook, publishedYear: e.target.value})} />
            </div>
            <div className="input-group">
              <label>Description</label>
              <input type="text" value={newBook.description} onChange={e => setNewBook({...newBook, description: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Book</button>
          </form>
        </div>

        {/* Upload Image */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Upload size={20} style={{ color: 'var(--accent-color)' }} />
            <h3>Upload Image</h3>
          </div>
          <form onSubmit={handleUploadImage}>
            <div className="input-group">
              <label>Select Image</label>
              <input type="file" accept="image/*" onChange={e => setUploadFile(e.target.files[0])} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Upload</button>
          </form>
          {uploadResult && (
            <div className="mt-4" style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '8px' }}>
              <p style={{ color: '#4ade80', fontSize: '0.875rem' }}>{uploadResult.message}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Saved as WebP: {uploadResult.file.path}</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
