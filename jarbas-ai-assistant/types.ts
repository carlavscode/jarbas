
// Fix: Import React to resolve 'React' namespace error for React.ReactNode
import React from 'react';

export interface Project {
  id: string;
  title: string;
  thumbnail: string;
  lastEdited: string;
  duration: string;
  type: 'video' | 'image';
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}

export interface AISuggestion {
  title: string;
  description: string;
  tags: string[];
}