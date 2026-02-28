import { useState, useEffect } from "react";

const DIETARY_OPTIONS = [
  { id: "vegan", label: "🌱 Vegan" },
  { id: "vegetarian", label: "🥗 Vegetarian" },
  { id: "gluten-free", label: "🌾 Gluten-Free" },
  { id: "dairy-free", label: "🥛 Dairy-Free" },
  { id: "keto", label: "🥑 Keto" },
  { id: "halal", label: "☪️ Halal" },
];

const STORAGE_KEY = "fridgeToFork_favorites";

function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveFavorites(favs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favs));
  } catch {}
}

// Chef SVG illustration
function ChefIllustration() {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ margin: "0 auto 24px", display: "block" }}>
      {/* Chef hat */}
      <ellipse cx="60" cy="38" rx="22" ry="6" fill="#f0ebe0" />
      <rect x="38" y="18" width="44" height="22" rx="8" fill="#f0ebe0" />
      <ellipse cx="60" cy="18" rx="16" ry="10" fill="white" />
      {/* Face */}
      <circle cx="60" cy="58" r="18" fill="#f5c78a" />
      {/* Eyes */}
      <circle cx="54" cy="55" r="2.5" fill="#3a2a1a" />
      <circle cx="66" cy="55" r="2.5" fill="#3a2a1a" />
      {/* Smile */}
      <path d="M53 63 Q60 70 67 63" stroke="#3a2a1a" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* Mustache */}
      <path d="M54 60 Q57 62 60 60 Q63 62 66 60" stroke="#8a5a2a" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* Body / uniform */}
      <rect x="40" y="74" width="40" height="32" rx="8" fill="#f0ebe0" />
      {/* Buttons */}
      <circle cx="60" cy="82" r="2" fill="#e8c97a" />
      <circle cx="60" cy="90" r="2" fill="#e8c97a" />
      <circle cx="60" cy="98" r="2" fill="#e8c97a" />
      {/* Arms */}
      <rect x="22" y="76" width="18" height="10" rx="5" fill="#f0ebe0" />
      <rect x="80" y="76" width="18" height="10" rx="5" fill="#f0ebe0" />
      {/* Ladle in right hand */}
      <circle cx="100" cy="81" r="5" fill="#e8c97a" stroke="#c9a84a" strokeWidth="1.5" />
      <line x1="96" y1="84" x2="86" y2="94" stroke="#c9a84a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  const [view, setView] = useState("home"); // home | favorites | recipe | favRecipe
  const [ingredientInput, setIngredientInput] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [dietary, setDietary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState(loadFavorites);
  const [selectedFav, setSelectedFav] = useState(null);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  function addIngredient() {
    const val = ingredientInput.trim();
    if (val && !ingredients.includes(val)) {
      setIngredients([...ingredients, val]);
    }
    setIngredientInput("");
  }

  function removeIngredient(i) {
    setIngredients(ingredients.filter((_, idx) => idx !== i));
  }

  function toggleDietary(id) {
    setDietary((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  }

  function isFavorited(r) {
    return favorites.some((f) => f.title === r?.title);
  }

  function toggleFavorite(r) {
    if (!r) return;
    if (isFavorited(r)) {
      setFavorites(favorites.filter((f) => f.title !== r.title));
    } else {
      setFavorites([...favorites, r]);
    }
  }

  async function generateRecipe() {
    if (ingredients.length === 0) {
      setError("Please add at least one ingredient.");
      return;
    }
    setError("");
    setLoading(true);
    setRecipe(null);

    const dietaryStr =
      dietary.length > 0 ? `Dietary requirements: ${dietary.join(", ")}.` : "";

    const prompt = `You are a creative chef. Based on the following ingredients, suggest ONE recipe the user can make. ${dietaryStr}

Ingredients available: ${ingredients.join(", ")}

Respond ONLY with a JSON object (no markdown, no backticks) in this exact format:
{
  "title": "Recipe Name",
  "description": "A short 1-2 sentence appetizing description",
  "prepTime": "15 mins",
  "cookTime": "30 mins",
  "servings": "4",
  "difficulty": "Easy",
  "ingredients": ["ingredient 1 with quantity", "ingredient 2 with quantity"],
  "steps": ["Step 1 description", "Step 2 description"],
  "tip": "One helpful chef tip"
}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map((b) => b.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setRecipe(parsed);
      setView("recipe");
    } catch (e) {
      setError("Couldn't generate a recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const styles = {
    app: {
      minHeight: "100vh",
      background: "#0d1117",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#f0ebe0",
    },
    header: {
      borderBottom: "1px solid #2a2a2a",
      padding: "20px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: "#0d1117",
    },
    logo: {
      fontSize: "22px",
      fontWeight: "bold",
      letterSpacing: "-0.5px",
      color: "#e8c97a",
      cursor: "pointer",
    },
    logoSub: { color: "#888", fontSize: "12px", fontWeight: "normal", letterSpacing: "2px", textTransform: "uppercase" },
    nav: { display: "flex", gap: "8px" },
    navBtn: (active) => ({
      background: active ? "#e8c97a" : "transparent",
      color: active ? "#0d1117" : "#888",
      border: "1px solid " + (active ? "#e8c97a" : "#333"),
      padding: "8px 18px",
      borderRadius: "100px",
      cursor: "pointer",
      fontSize: "13px",
      fontFamily: "inherit",
      transition: "all 0.2s",
    }),
    main: { maxWidth: "700px", margin: "0 auto", padding: "40px 24px" },
    hero: { textAlign: "center", marginBottom: "48px" },
    heroTitle: {
      fontSize: "clamp(32px, 6vw, 56px)",
      fontWeight: "bold",
      lineHeight: 1.15,
      marginBottom: "16px",
      color: "#f0ebe0",
    },
    heroAccent: { color: "#e8c97a" },
    heroSub: { color: "#777", fontSize: "16px", lineHeight: 1.6 },
    section: { marginBottom: "32px" },
    label: { fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase", color: "#e8c97a", marginBottom: "12px", display: "block" },
    inputRow: { display: "flex", gap: "10px" },
    input: {
      flex: 1,
      background: "#161b22",
      border: "1px solid #30363d",
      borderRadius: "10px",
      padding: "14px 18px",
      color: "#f0ebe0",
      fontSize: "15px",
      fontFamily: "inherit",
      outline: "none",
    },
    addBtn: {
      background: "#e8c97a",
      color: "#0d1117",
      border: "none",
      borderRadius: "10px",
      padding: "14px 20px",
      cursor: "pointer",
      fontWeight: "bold",
      fontSize: "20px",
      fontFamily: "inherit",
    },
    tagList: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" },
    tag: {
      background: "#1e2a1e",
      border: "1px solid #2d4a2d",
      borderRadius: "100px",
      padding: "6px 14px 6px 10px",
      fontSize: "14px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      color: "#a8d5a8",
    },
    tagRemove: { cursor: "pointer", color: "#666", fontSize: "16px", lineHeight: 1 },
    filterGrid: { display: "flex", flexWrap: "wrap", gap: "10px" },
    filterBtn: (active) => ({
      background: active ? "#2a3a1a" : "#161b22",
      border: "1px solid " + (active ? "#5a8a3a" : "#30363d"),
      color: active ? "#a8d5a8" : "#888",
      borderRadius: "100px",
      padding: "8px 18px",
      cursor: "pointer",
      fontSize: "14px",
      fontFamily: "inherit",
      transition: "all 0.2s",
    }),
    generateBtn: {
      width: "100%",
      background: "linear-gradient(135deg, #e8c97a, #d4a843)",
      color: "#0d1117",
      border: "none",
      borderRadius: "14px",
      padding: "18px",
      fontSize: "17px",
      fontWeight: "bold",
      cursor: "pointer",
      fontFamily: "inherit",
      letterSpacing: "0.5px",
      marginTop: "8px",
    },
    error: { color: "#f87171", fontSize: "14px", marginTop: "8px", textAlign: "center" },
    // Recipe view
    recipeCard: { background: "#161b22", borderRadius: "18px", overflow: "hidden", border: "1px solid #30363d" },
    recipeHeader: { padding: "32px 32px 24px", background: "#1a2030" },
    recipeTitle: { fontSize: "28px", fontWeight: "bold", color: "#f0ebe0", marginBottom: "10px" },
    recipeDesc: { color: "#888", fontSize: "15px", lineHeight: 1.6, marginBottom: "20px" },
    recipeMeta: { display: "flex", gap: "24px", flexWrap: "wrap" },
    metaItem: { display: "flex", flexDirection: "column", gap: "2px" },
    metaLabel: { fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase", color: "#555" },
    metaValue: { fontSize: "15px", color: "#e8c97a", fontWeight: "bold" },
    recipeBody: { padding: "32px" },
    sectionTitle: { fontSize: "13px", letterSpacing: "2px", textTransform: "uppercase", color: "#e8c97a", marginBottom: "16px", borderBottom: "1px solid #2a2a2a", paddingBottom: "8px" },
    ingredientList: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" },
    ingredientItem: { display: "flex", alignItems: "center", gap: "12px", fontSize: "15px", color: "#ccc" },
    ingredientDot: { width: "6px", height: "6px", borderRadius: "50%", background: "#e8c97a", flexShrink: 0 },
    stepList: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "16px" },
    stepItem: { display: "flex", gap: "16px" },
    stepNum: { width: "32px", height: "32px", borderRadius: "50%", background: "#e8c97a22", border: "1px solid #e8c97a44", display: "flex", alignItems: "center", justifyContent: "center", color: "#e8c97a", fontSize: "13px", fontWeight: "bold", flexShrink: 0 },
    stepText: { fontSize: "15px", color: "#ccc", lineHeight: 1.7, paddingTop: "4px" },
    tip: { background: "#1e2a1e", border: "1px solid #2d4a2d", borderRadius: "12px", padding: "16px 20px", fontSize: "14px", color: "#a8d5a8", marginTop: "24px" },
    actionRow: { display: "flex", gap: "12px", marginBottom: "24px" },
    backBtn: { background: "transparent", border: "1px solid #333", color: "#888", borderRadius: "10px", padding: "10px 18px", cursor: "pointer", fontFamily: "inherit", fontSize: "14px" },
    favBtn: (active) => ({
      background: active ? "#4a1a1a" : "transparent",
      border: "1px solid " + (active ? "#8a3a3a" : "#333"),
      color: active ? "#f87171" : "#888",
      borderRadius: "10px",
      padding: "10px 18px",
      cursor: "pointer",
      fontFamily: "inherit",
      fontSize: "14px",
    }),
    // Favorites
    favGrid: { display: "flex", flexDirection: "column", gap: "16px" },
    favCard: { background: "#161b22", border: "1px solid #30363d", borderRadius: "14px", padding: "20px 24px", cursor: "pointer", transition: "border-color 0.2s" },
    favCardTitle: { fontSize: "18px", fontWeight: "bold", color: "#f0ebe0", marginBottom: "6px" },
    favCardDesc: { fontSize: "13px", color: "#666" },
    emptyState: { textAlign: "center", padding: "60px 0", color: "#555" },
    loadingSpinner: { textAlign: "center", padding: "60px 0" },
    spinner: {
      display: "inline-block",
      width: "40px",
      height: "40px",
      border: "3px solid #2a2a2a",
      borderTop: "3px solid #e8c97a",
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
    },
  };

  const displayRecipe = selectedFav || (view === "recipe" ? recipe : null);
  const inRecipeView = (view === "recipe" && recipe) || selectedFav;

  return (
    <div style={styles.app}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input:focus { border-color: #e8c97a !important; }
        input::placeholder { color: #444; }
        button:hover { opacity: 0.88; }
      `}</style>

      <header style={styles.header}>
        <div style={{ cursor: "pointer" }} onClick={() => { setView("home"); setSelectedFav(null); }}>
          <div style={styles.logo}>👨‍🍳 Be Your Own Chef</div>
          <div style={styles.logoSub}>AI Recipe Finder</div>
        </div>
        <nav style={styles.nav}>
          <button style={styles.navBtn(view === "home" && !selectedFav)} onClick={() => { setView("home"); setSelectedFav(null); }}>Find Recipe</button>
          <button style={styles.navBtn(view === "favorites" || selectedFav)} onClick={() => { setSelectedFav(null); setView("favorites"); }}>
            ♥ Saved {favorites.length > 0 ? `(${favorites.length})` : ""}
          </button>
        </nav>
      </header>

      <main style={styles.main}>

        {/* HOME VIEW */}
        {view === "home" && !loading && (
          <>
            <div style={styles.hero}>
              <ChefIllustration />
              <h1 style={styles.heroTitle}>Be Your <span style={styles.heroAccent}>Own Chef</span></h1>
              <p style={styles.heroSub}>Add your ingredients, set your dietary needs,<br />and let AI create the perfect recipe for you.</p>
            </div>

            <div style={styles.section}>
              <span style={styles.label}>Your Ingredients</span>
              <div style={styles.inputRow}>
                <input
                  style={styles.input}
                  value={ingredientInput}
                  onChange={(e) => setIngredientInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addIngredient()}
                  placeholder="e.g. chicken, tomatoes, garlic..."
                />
                <button style={styles.addBtn} onClick={addIngredient}>+</button>
              </div>
              {ingredients.length > 0 && (
                <div style={styles.tagList}>
                  {ingredients.map((ing, i) => (
                    <span key={i} style={styles.tag}>
                      {ing}
                      <span style={styles.tagRemove} onClick={() => removeIngredient(i)}>×</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div style={styles.section}>
              <span style={styles.label}>Dietary Preferences</span>
              <div style={styles.filterGrid}>
                {DIETARY_OPTIONS.map((d) => (
                  <button key={d.id} style={styles.filterBtn(dietary.includes(d.id))} onClick={() => toggleDietary(d.id)}>
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <button style={styles.generateBtn} onClick={generateRecipe}>
              ✨ Generate My Recipe
            </button>
            {error && <p style={styles.error}>{error}</p>}
          </>
        )}

        {/* LOADING */}
        {loading && (
          <div style={styles.loadingSpinner}>
            <div style={styles.spinner} />
            <p style={{ color: "#666", marginTop: "20px" }}>Cooking up your recipe...</p>
          </div>
        )}

        {/* RECIPE VIEW */}
        {inRecipeView ? (
          <>
            <div style={styles.actionRow}>
              <button style={styles.backBtn} onClick={() => {
                if (selectedFav) { setSelectedFav(null); setView("favorites"); }
                else { setView("home"); }
              }}>← Back</button>
              <button style={styles.favBtn(isFavorited(displayRecipe))} onClick={() => toggleFavorite(displayRecipe)}>
                {isFavorited(displayRecipe) ? "♥ Saved" : "♡ Save Recipe"}
              </button>
              {view === "recipe" && !selectedFav && (
                <button style={{ ...styles.backBtn, marginLeft: "auto" }} onClick={() => { setView("home"); setRecipe(null); }}>
                  Try Another
                </button>
              )}
            </div>
            <div style={styles.recipeCard}>
              <div style={styles.recipeHeader}>
                <h2 style={styles.recipeTitle}>{displayRecipe.title}</h2>
                <p style={styles.recipeDesc}>{displayRecipe.description}</p>
                <div style={styles.recipeMeta}>
                  <div style={styles.metaItem}><span style={styles.metaLabel}>Prep</span><span style={styles.metaValue}>{displayRecipe.prepTime}</span></div>
                  <div style={styles.metaItem}><span style={styles.metaLabel}>Cook</span><span style={styles.metaValue}>{displayRecipe.cookTime}</span></div>
                  <div style={styles.metaItem}><span style={styles.metaLabel}>Serves</span><span style={styles.metaValue}>{displayRecipe.servings}</span></div>
                  <div style={styles.metaItem}><span style={styles.metaLabel}>Difficulty</span><span style={styles.metaValue}>{displayRecipe.difficulty}</span></div>
                </div>
              </div>
              <div style={styles.recipeBody}>
                <p style={styles.sectionTitle}>Ingredients</p>
                <ul style={styles.ingredientList}>
                  {displayRecipe.ingredients?.map((ing, i) => (
                    <li key={i} style={styles.ingredientItem}><span style={styles.ingredientDot} />{ing}</li>
                  ))}
                </ul>

                <p style={{ ...styles.sectionTitle, marginTop: "28px" }}>Instructions</p>
                <ol style={styles.stepList}>
                  {displayRecipe.steps?.map((step, i) => (
                    <li key={i} style={styles.stepItem}>
                      <span style={styles.stepNum}>{i + 1}</span>
                      <span style={styles.stepText}>{step}</span>
                    </li>
                  ))}
                </ol>

                {displayRecipe.tip && (
                  <div style={styles.tip}>
                    <strong>💡 Chef's Tip:</strong> {displayRecipe.tip}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}


        {/* FAVORITES VIEW */}
        {view === "favorites" && !selectedFav && (
          <>
            <h2 style={{ fontSize: "24px", marginBottom: "24px", color: "#f0ebe0" }}>Saved Recipes</h2>
            {favorites.length === 0 ? (
              <div style={styles.emptyState}>
                <p style={{ fontSize: "48px" }}>♡</p>
                <p>No saved recipes yet.<br />Generate one and save it!</p>
              </div>
            ) : (
              <div style={styles.favGrid}>
                {favorites.map((fav, i) => (
                  <div key={i} style={styles.favCard} onClick={() => setSelectedFav(fav)}>
                    <div style={styles.favCardTitle}>{fav.title}</div>
                    <div style={styles.favCardDesc}>{fav.description}</div>
                    <div style={{ marginTop: "12px", display: "flex", gap: "16px" }}>
                      <span style={{ fontSize: "12px", color: "#555" }}>⏱ {fav.prepTime} prep</span>
                      <span style={{ fontSize: "12px", color: "#555" }}>🔥 {fav.cookTime} cook</span>
                      <span style={{ fontSize: "12px", color: "#555" }}>👤 Serves {fav.servings}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

      </main>
    </div>
  );
}
