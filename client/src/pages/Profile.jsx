import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/RecipeCard';

export default function Profile() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios
      .get('/api/users/me/recipes')
      .then((res) => setRecipes(res.data))
      .catch(() => setError('Failed to load your recipes.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8 flex items-center justify-between">
        <div>
          <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center text-2xl font-bold text-orange-500 mb-2">
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <h1 className="text-xl font-bold text-gray-900">{user?.username}</h1>
          <p className="text-gray-500 text-sm">{user?.email}</p>
        </div>
        <Link
          to="/create"
          className="bg-orange-500 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-orange-600 transition-colors"
        >
          + New Recipe
        </Link>
      </div>

      {/* My recipes */}
      <h2 className="text-lg font-semibold text-gray-900 mb-4">My Recipes ({recipes.length})</h2>

      {error && <p className="text-red-500">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
              <div className="aspect-video bg-gray-200" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">👨‍🍳</p>
          <p className="text-lg">No recipes yet</p>
          <Link to="/create" className="text-orange-500 hover:underline text-sm mt-1 inline-block">
            Create your first recipe →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={{ ...recipe, username: user.username }} />
          ))}
        </div>
      )}
    </div>
  );
}
