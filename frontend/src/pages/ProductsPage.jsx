import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { getProducts, searchProducts, getByCategory, getCategories } from '../api/products';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    getCategories().then(res => setCategories(['All', ...(res.data.data || [])]));
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (keyword) {
        res = await searchProducts(keyword, page);
      } else if (activeCategory !== 'All') {
        res = await getByCategory(activeCategory, page);
      } else {
        res = await getProducts(page);
      }
      const paged = res.data.data;
      setProducts(paged?.content || []);
      setTotalPages(paged?.totalPages || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [keyword, activeCategory, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleSearch = e => {
    e.preventDefault();
    setKeyword(searchInput);
    setActiveCategory('All');
    setPage(0);
  };

  const handleCategory = (cat) => {
    setActiveCategory(cat);
    setKeyword('');
    setSearchInput('');
    setPage(0);
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>All Products</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {keyword ? `Results for "${keyword}"` : activeCategory !== 'All' ? `Browsing: ${activeCategory}` : 'Discover our full collection'}
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-input" style={{ paddingLeft: '42px' }} placeholder="Search products, categories…"
              value={searchInput} onChange={e => setSearchInput(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">
            <Search size={15} /> Search
          </button>
        </form>

        {/* Category Filters */}
        {categories.length > 0 && (
          <div className="filters">
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <SlidersHorizontal size={14} /> Filter:
            </span>
            {categories.map(cat => (
              <button key={cat} className={`filter-chip ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategory(cat)}>{cat}</button>
            ))}
          </div>
        )}

        {/* Products Grid */}
        {loading ? <Spinner /> : products.length > 0 ? (
          <>
            <div className="products-grid">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>‹</button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
                  <button key={i} className={`page-btn ${page === i ? 'active' : ''}`} onClick={() => setPage(i)}>{i + 1}</button>
                ))}
                <button className="page-btn" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>›</button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <Search size={48} />
            <h3>No products found</h3>
            <p>{keyword ? `No results for "${keyword}". Try a different search.` : 'No products available in this category.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
