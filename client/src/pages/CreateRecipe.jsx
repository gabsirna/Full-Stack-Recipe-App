import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import RecipeForm from '../components/RecipeForm';

export default function CreateRecipe() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (formData) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/recipes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/recipe/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create recipe.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Recipe</h1>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}
      <RecipeForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}
