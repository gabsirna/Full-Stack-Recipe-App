import { Link } from 'react-router-dom';

export default function RecipeCard({ recipe }) {
  return (
    <Link
      to={`/recipe/${recipe.id}`}
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group"
    >
      <div className="aspect-video bg-gray-100 overflow-hidden">
        {recipe.image_url ? (
          <img
            src={recipe.image_url}
            alt={recipe.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl">
            🍽️
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 group-hover:text-orange-500 transition-colors line-clamp-2">
            {recipe.title}
          </h3>
          {recipe.is_vegetarian && (
            <span className="flex-shrink-0 bg-green-100 text-green-700 text-xs font-medium px-2 py-0.5 rounded-full">
              🌿 Veg
            </span>
          )}
        </div>

        {recipe.description && (
          <p className="text-gray-500 text-sm line-clamp-2 mb-3">{recipe.description}</p>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>by {recipe.username}</span>
          <div className="flex items-center gap-3">
            {recipe.category && (
              <span className="bg-gray-100 px-2 py-0.5 rounded-full">{recipe.category}</span>
            )}
            {recipe.prep_time && <span>⏱ {recipe.prep_time} min</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}
