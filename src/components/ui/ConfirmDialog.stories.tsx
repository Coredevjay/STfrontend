import type { Meta, StoryObj } from '@storybook/react';
import { ConfirmDialog } from './ConfirmDialog';

const noop = () => {};

const meta = {
  title: 'UI/ConfirmDialog',
  component: ConfirmDialog,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  args: {
    open: true,
    title: 'Are you sure?',
    onConfirm: noop,
    onCancel: noop,
  },
  argTypes: {
    open: { control: 'boolean' },
    destructive: { control: 'boolean' },
    isLoading: { control: 'boolean' },
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    description: 'This action will apply to the selected items.',
    confirmLabel: 'Confirm',
  },
};

export const Destructive: Story = {
  args: {
    title: 'Delete course?',
    description: 'This permanently removes the course and all of its lessons. This cannot be undone.',
    confirmLabel: 'Delete',
    destructive: true,
  },
};

export const Loading: Story = {
  args: {
    title: 'Delete course?',
    description: 'This permanently removes the course and all of its lessons.',
    confirmLabel: 'Delete',
    loadingText: 'Deleting…',
    destructive: true,
    isLoading: true,
  },
};

export const WithChildren: Story = {
  args: {
    title: 'Revoke access',
    description: 'Give a reason so the learner knows why access was removed.',
    confirmLabel: 'Revoke',
    destructive: true,
    children: (
      <textarea
        aria-label="Reason"
        className="mt-3 w-full rounded-md border border-ink-200 p-2 text-sm"
        rows={3}
      />
    ),
  },
};

export const Closed: Story = {
  args: {
    open: false,
  },
};
