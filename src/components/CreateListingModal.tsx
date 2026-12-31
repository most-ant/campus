import React, { useEffect, useState } from 'react';
import {
  X,
  Plus,
} from 'lucide-react';
import { ItemCategory, ItemCondition, CampusId } from '../types';
import { CAMPUSES } from '../data/campuses';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../context/AuthContext';

interface CreateListingModalProps {
  onClose: () => void;
  onSuccess: (itemId: string) => void;
}

export const CreateListingModal: React.FC<CreateListingModalProps> = ({
  onClose,
  onSuccess,
}) => {
  const { addItem } = useMarketplace();
  const { currentUser } = useAuth();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('textbooks');
  const [condition, setCondition] = useState<ItemCondition>('Like New');
  const [priceRwf, setPriceRwf] = useState<number | ''>('');
  const [originalRetailRwf, setOriginalRetailRwf] = useState<number | ''>('');
  const [campusId, setCampusId] = useState<CampusId | 'public'>(currentUser?.campusId || 'public');
  const [courseCode, setCourseCode] = useState('');
  const [suggestedMeetup, setSuggestedMeetup] = useState(
    CAMPUSES.find((campus) => campus.id === currentUser?.campusId)?.popularMeetups[0]
      || 'Agree on a safe public meetup with the buyer'
  );
  const [photos, setPhotos] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const urls = photos.map((photo) => URL.createObjectURL(photo));
    setPreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [photos]);

  const currentPrice = typeof priceRwf === 'number' ? priceRwf : 0;
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setErrorMsg('Sign in before creating a listing.');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Please enter a descriptive item title');
      return;
    }
    if (!currentPrice || currentPrice < 500) {
      setErrorMsg('Please set a valid price (minimum 500 RWF)');
      return;
    }
    if (typeof originalRetailRwf !== 'number' || originalRetailRwf <= currentPrice) {
      setErrorMsg('Enter the typical new-market price; it must be higher than your selling price.');
      return;
    }
    if (photos.length === 0) {
      setErrorMsg('Add at least one clear photo of the actual item.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Please write a brief description of condition');
      return;
    }

    setIsSubmitting(true);
    try {
      const newItem = await addItem({
        title: title.trim(),
        category,
        condition,
        priceRwf: currentPrice,
        originalRetailRwf,
        campusId,
        courseCode: courseCode.trim().toUpperCase() || undefined,
        suggestedMeetup,
        images: photos,
        description: description.trim(),
        sellerId: currentUser.id,
      });

      onSuccess(newItem.id);
      onClose();
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Failed to list item');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-850 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">List an item from your stock</h3>
              <p className="text-[11px] text-slate-400">Give buyers clear photos, condition, and honest prices</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Title of Material / Equipment *
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Casio fx-991EX ClassWiz Calculator, Clinical Lab Coat (L), Campbell Biology..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {/* Category & Condition grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="textbooks">Textbooks &amp; Course Packs</option>
                <option value="electronics">Tech, Calculators &amp; Sensors</option>
                <option value="lab_tools">Lab Coats, Kits &amp; Drafting Tools</option>
                <option value="dorm">Dorm &amp; Hostel Essentials</option>
                <option value="summaries">Past Papers &amp; Lecture Notes</option>
                <option value="stationery">Stationery &amp; Supplies</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Condition *</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as ItemCondition)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="Like New">Like New (Mint, Barely Used)</option>
                <option value="Good">Good (Working, Normal Wear)</option>
                <option value="Brand New">Brand New (Unopened/Unused)</option>
                <option value="Fair / Well-Used">Fair / Well-Used (Functional)</option>
              </select>
            </div>
          </div>

          {/* Asking price and new-market reference */}
          <div className="rounded-2xl bg-slate-800/60 border border-slate-700 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-amber-300 mb-1">
                  Your Selling Price (RWF) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="500"
                    step="1"
                    required
                    value={priceRwf}
                    onChange={(e) => setPriceRwf(e.target.value ? Number(e.target.value) : '')}
                    className="w-full bg-slate-900 border border-amber-400/50 rounded-xl pl-3 pr-12 py-2 text-sm font-mono font-bold text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-bold text-amber-400/80">
                    RWF
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Typical New-Market Price (RWF) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={currentPrice + 1}
                    step="1"
                    required
                    value={originalRetailRwf}
                    onChange={(e) => setOriginalRetailRwf(e.target.value ? Number(e.target.value) : '')}
                    placeholder="e.g. 30000"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-3 pr-12 py-2 text-xs font-mono text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-600"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-500">RWF</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-3 text-xs space-y-1.5">
              <p className="text-[10px] text-slate-400 mt-1">
                Enter a realistic new-market price buyers can check with local retailers. This reference is seller-provided and not verified by CampusTrade. Listings must be priced below it.
              </p>
            </div>
          </div>

          {/* Listing Location & Meetup Point */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Listing location *</label>
              <select
                value={campusId}
                onChange={(e) => {
                  const newCamp = e.target.value as CampusId | 'public';
                  setCampusId(newCamp);
                  if (newCamp === 'public') {
                    setSuggestedMeetup('Agree on a safe public meetup in your area');
                    return;
                  }
                  const found = CAMPUSES.find((c) => c.id === newCamp);
                  if (found && found.popularMeetups.length > 0) {
                    setSuggestedMeetup(found.popularMeetups[0]);
                  }
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="public">Public / Rwanda-wide (not campus-specific)</option>
                {CAMPUSES.map((camp) => (
                  <option key={camp.id} value={camp.id}>
                    {camp.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {campusId === 'public' ? 'Suggested Safe Public Meetup / Area *' : 'Suggested Safe Campus Meetup *'}
              </label>
              <input
                type="text"
                required
                value={suggestedMeetup}
                onChange={(e) => setSuggestedMeetup(e.target.value)}
                placeholder={campusId === 'public'
                  ? 'e.g. Kigali city centre, public meetup to agree with buyer'
                  : 'e.g. Central Library Gate, Engineering Block 4...'}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          {/* Course Code (Optional) */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Course Code (Optional - helps students find required items)
            </label>
            <input
              type="text"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              placeholder="e.g., MAT101, BIO201, ENG302, ACC102"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {/* Actual item photos */}
          <div>
            <label htmlFor="listing-photos" className="block text-xs font-bold text-slate-300 mb-1">
              Real item photos <span className="text-amber-400">*</span>
            </label>
            <p className="mb-2 text-[11px] text-slate-400">Choose 1–5 JPG, PNG, or WebP photos, up to 5 MB each.</p>
            <input
              id="listing-photos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              required={photos.length === 0}
              onChange={(event) => {
                const files = Array.from(event.currentTarget.files || []);
                const invalid = files.length > 5 || files.some(
                  (file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024
                );
                if (invalid) {
                  setErrorMsg('Choose up to 5 JPG, PNG, or WebP photos, no larger than 5 MB each.');
                  setPhotos([]);
                } else {
                  setErrorMsg('');
                  setPhotos(files);
                }
              }}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-400 file:px-3 file:py-2 file:text-xs file:font-bold file:text-slate-950"
            />
            {previewUrls.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {previewUrls.map((url, index) => (
                  <img key={url} src={url} alt={`Selected item photo ${index + 1}`} className="aspect-square w-full rounded-xl border border-slate-700 object-cover" />
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Description &amp; Condition Details *
            </label>
            <textarea
              rows={3}
              required
              maxLength={3000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain how you used it, what's included (cables, covers, notes), and why it's great value for money..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 leading-relaxed"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-400/20 transition active:scale-95 cursor-pointer disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? 'Uploading photos…' : 'Publish listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
