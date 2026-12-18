import type { Meta, StoryObj } from '@storybook/react';
import { Breadcrumb } from './Breadcrumb';

const meta = {
  title: 'UI/Breadcrumb',
  component: Breadcrumb,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    structuredData: {
      control: 'boolean',
      description: 'Emit BreadcrumbList JSON-LD. Set to false when a page already renders one.',
    },
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'Courses', href: '/courses' },
      { label: 'Web Development' },
    ],
  },
};

export const Shallow: Story = {
  args: {
    items: [{ label: 'Home', href: '/' }, { label: 'Settings' }],
  },
};

export const Truncated: Story = {
  name: 'Truncated (mobile collapses middle items)',
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'Courses', href: '/courses' },
      { label: 'Web Development', href: '/courses?category=web' },
      { label: 'Frontend', href: '/courses?category=frontend' },
      { label: 'React Fundamentals', href: '/courses/react-fundamentals' },
      { label: 'Lesson 3' },
    ],
  },
};

export const WithoutStructuredData: Story = {
  args: {
    structuredData: false,
    items: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard' },
    ],
  },
};
