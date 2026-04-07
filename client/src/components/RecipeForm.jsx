import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Soup', 'Salad', 'Other'];

export default function RecipeForm({ onSubmit, defaultValues, isLoading }) {
  const [imagePreview, setImagePreview] = useState(defaultValues?.image_url || null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: defaultValues?.title || '',
      description: defaultValues?.description || '',
      category: defaultValues?.category || '',
      prep_time: defaultValues?.prep_time || '',
      is_vegetarian: defaultValues?.is_vegetarian || false,
      ingredients: defaultValues?.ingredients?.length
        ? defaultValues.ingredients
        : [{ value: '' }],
      steps: defaultValues?.steps?.length ? defaultValues.steps : [{ value: '' }],
    },
  });

  const { fields: ingredientFields, append: addIngredient, remove: removeIngredient } = useFieldArray({
    control,
    name: 'ingredients',
  });
  const { fields: stepFields, append: addStep, remove: removeStep } = useFieldArray({
    control,
    name: 'steps',
  });

  const imageFile = watch('image');
  useEffect(() => {
    if (imageFile && imageFile[0]) {
      const url = URL.createObjectURL(imageFile[0]);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [imageFile]);

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description || '');
    formData.append('category', data.category || '');
    formData.append('prep_time', data.prep_time || '');
    formData.append('is_vegetarian', data.is_vegetarian);
    formData.append('ingredients', JSON.stringify(data.ingredients.map((i) => i.value)));
    formData.append('steps', JSON.stringify(data.steps.map((s) => s.value)));
    if (data.image && data.image[0]) {
      formData.append('image', data.image[0]);
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Recipe Image</label>
        {imagePreview && (
          <img
            src={imagePreview}
            alt="Preview"
            className="w-full h-48 object-cover rounded-lg mb-2"
          />
        )}
        <input
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          {...register('image')}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
        />
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          {...register('title', { required: 'Title is required' })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
          placeholder="e.g. Creamy Tomato Pasta"
        />
        {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
          placeholder="Brief description of the dish..."
        />
      </div>

      {/* Category, Prep Time, Vegetarian */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            {...register('category')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
          >
            <option value="">Select...</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time (min)</label>
          <input
            type="number"
            min="1"
            {...register('prep_time')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="30"
          />
        </div>

        <div className="flex items-center gap-2 mt-6">
          <input
            type="checkbox"
            id="is_vegetarian"
            {...register('is_vegetarian')}
            className="w-4 h-4 text-orange-500 rounded"
          />
          <label htmlFor="is_vegetarian" className="text-sm font-medium text-gray-700">
            Vegetarian
          </label>
        </div>
      </div>

      {/* Ingredients */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Ingredients</label>
        <div className="space-y-2">
          {ingredientFields.map((field, i) => (
            <div key={field.id} className="flex gap-2">
              <input
                {...register(`ingredients.${i}.value`)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder={`Ingredient ${i + 1}`}
              />
              {ingredientFields.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeIngredient(i)}
                  className="text-red-400 hover:text-red-600 px-2"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => addIngredient({ value: '' })}
          className="mt-2 text-orange-500 hover:text-orange-700 text-sm font-medium"
        >
          + Add ingredient
        </button>
      </div>

      {/* Steps */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Steps</label>
        <div className="space-y-2">
          {stepFields.map((field, i) => (
            <div key={field.id} className="flex gap-2">
              <span className="flex-shrink-0 w-6 h-6 mt-2.5 bg-orange-100 text-orange-700 rounded-full text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <textarea
                {...register(`steps.${i}.value`)}
                rows={2}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder={`Step ${i + 1}`}
              />
              {stepFields.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeStep(i)}
                  className="text-red-400 hover:text-red-600 px-2"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => addStep({ value: '' })}
          className="mt-2 text-orange-500 hover:text-orange-700 text-sm font-medium"
        >
          + Add step
        </button>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Saving...' : 'Save Recipe'}
      </button>
    </form>
  );
}
