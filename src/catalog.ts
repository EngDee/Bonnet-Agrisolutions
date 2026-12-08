namespace BonnetStore {
  export const categories = [
    'AI & Breeding',
    'Genetics & Semen',
    'Veterinary Equipment',
    'Dairy Farm Solutions'
  ] as const;

  export type Category = (typeof categories)[number];
  export type CategoryFilter = Category | 'All';

  export interface Product {
    id: string;
    name: string;
    category: Category;
    description: string;
    image: string;
    tag: string;
    sellerId?: string;
    status?: 'draft' | 'published' | 'archived';
  }

  export const products: Product[] = [
    { id: 'ai-kit', name: 'AI & breeding equipment', category: 'AI & Breeding', description: 'Equipment and accessories for artificial insemination work.', image: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=900&q=82', tag: 'Breeding essentials' },
    { id: 'genetics', name: 'Genetics & semen', category: 'Genetics & Semen', description: 'Conventional and sexed semen options for your breeding plans.', image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=900&q=82', tag: 'Genetics' },
    { id: 'vet-tools', name: 'Veterinary equipment', category: 'Veterinary Equipment', description: 'Practical veterinary tools for routine farm care.', image: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=900&q=82', tag: 'Animal health' },
    { id: 'dairy-care', name: 'Dairy farm solutions', category: 'Dairy Farm Solutions', description: 'Hygiene, udder care and farm management supplies.', image: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=900&q=82', tag: 'Dairy care' },
    { id: 'ln2-tanks', name: 'LN₂ storage tanks', category: 'AI & Breeding', description: 'Ask about tank sizes and accessories for your operation.', image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=82', tag: 'Storage' },
    { id: 'insemination', name: 'Insemination accessories', category: 'AI & Breeding', description: 'Browse accessories for artificial insemination procedures.', image: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=900&q=82', tag: 'Equipment' },
    { id: 'vet-supplies', name: 'Veterinary tools & supplies', category: 'Veterinary Equipment', description: 'Tell us which tools or animal health items you need.', image: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=900&q=82', tag: 'Farm essentials' },
    { id: 'hygiene', name: 'Udder care & hygiene', category: 'Dairy Farm Solutions', description: 'Explore hygiene supplies for dairy routines.', image: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=900&q=82', tag: 'Farm hygiene' }
  ];

  export function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character] ?? character);
  }
}

