export default function MenuList({ menu, onAddToCart }) {
  const categories = [...new Set(menu.map(item => item.category))];

  return (
    <div className="menu-container">
      {categories.map(category => (
        <div key={category} className="menu-category">
          <h3 className="category-title">{category}</h3>
          <div className="items-grid">
            {menu
              .filter(item => item.category === category)
              .map(item => (
                <div key={item.id} className="menu-item">
                  <div className="item-content">
                    <h4>{item.name}</h4>
                    <p className="description">{item.description}</p>
                    <div className="item-footer">
                      <span className="price">{item.price}₽</span>
                      <button
                        className="btn-add"
                        onClick={() => onAddToCart(item)}
                      >
                        + В корзину
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
