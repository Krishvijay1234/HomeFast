import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Layers, Hammer, Droplets, Grid } from 'lucide-react';

export default function CategorySection() {
  const { selectedCategory, setSelectedCategory, setSearchQuery } = useContext(AppContext);

  const categories = [
    { id: 'All', name: 'All Products', icon: <Layers size={22} />, desc: 'Browse catalog', colorClass: 'cat-all' },
    { id: 'Hardware', name: 'Hardware & Tools', icon: <Hammer size={22} />, desc: 'Drills, anchors, locks & glues', colorClass: 'cat-hardware' },
    { id: 'Sanitaryware', name: 'Sanitary & Fitting', icon: <Droplets size={22} />, desc: 'Faucets, showers, valves & pipes', colorClass: 'cat-sanitary' },
    { id: 'Plywood & Timber', name: 'Plywood & Boards', icon: <Grid size={22} />, desc: 'MDF, veneers, planks & banding', colorClass: 'cat-plywood' }
  ];

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setSearchQuery(''); // clear query when switching categories
  };

  return (
    <section className="category-section">
      <div className="section-title-wrap">
        <h2 className="section-title">Shop by Category</h2>
        <span className="section-subtitle">Superfast delivery in 59 minutes</span>
      </div>

      <div className="categories-grid">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className={`category-card ${selectedCategory === cat.id ? 'active' : ''} ${cat.colorClass}`}
            onClick={() => handleCategorySelect(cat.id)}
          >
            <div className="category-icon-bg">
              {cat.icon}
            </div>
            <div className="category-meta">
              <span className="category-name">{cat.name}</span>
              <span className="category-desc">{cat.desc}</span>
            </div>
            <span className="category-accent-dot"></span>
          </div>
        ))}
      </div>
    </section>
  );
}
