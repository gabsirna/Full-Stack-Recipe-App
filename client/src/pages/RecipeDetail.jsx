import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    axios
      .get(`/api/recipes/${id}`)
      .then((res) => setRecipe(res.data))
      .catch(() => setError('Recipe not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this recipe?')) return;
    setDeleting(true);
    try {
      await axios.delete(`/api/recipes/${id}`);
      navigate('/profile');
    } catch {
      alert('Failed to delete recipe.');
      setDeleting(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-400 animate-pulse">Loading...</div>;
  if (error) return <div className="text-center py-20 text-red-500">{error}</div>;
  if (!recipe) return null;

  const isOwner = user?.id === recipe.user_id;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Image */}
      {recipe.image_url && (
        <div className="rounded-2xl overflow-hidden mb-6 aspect-video">
          <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="text-3xl font-bold text-gray-900">{recipe.title}</h1>
        {isOwner && (
          <div className="flex gap-2 flex-shrink-0">
            <Link
              to={`/edit/${recipe.id}`}
              className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
            >
              Edit
            </Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-600 transition-colors disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-3 mb-6 text-sm">
        {recipe.is_vegetarian && (
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
            🌿 Vegetarian
          </span>
        )}
        {recipe.category && (
          <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full font-medium">
            {recipe.category}
          </span>
        )}
        {recipe.prep_time && (
          <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full font-medium">
            ⏱ {recipe.prep_time} min
          </span>
        )}
        <span className="text-gray-400">by {recipe.username}</span>
      </div>

      {recipe.description && (
        <p className="text-gray-600 leading-relaxed mb-8">{recipe.description}</p>
      )}

      {/* Ingredients */}
      {recipe.ingredients?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-3">Ingredients</h2>
          <ul className="space-y-2">
            {recipe.ingredients.map((ing, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-700">
                <span className="w-2 h-2 bg-orange-400 rounded-full flex-shrink-0" />
                {ing}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Steps */}
      {recipe.steps?.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">Instructions</h2>
          <ol className="space-y-4">
            {recipe.steps.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex-shrink-0 w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  {i + 1}
                </span>
                <p className="text-gray-700 leading-relaxed pt-0.5">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
