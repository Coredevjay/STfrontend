import type { Meta, StoryObj } from '@storybook/react';
import { CountdownTimer } from './CountdownTimer';

const meta = {
  title: 'UI/CountdownTimer',
  component: CountdownTimer,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
    label: 'Offer expires in',
  },
  argTypes: {
    expiresAt: {
      control: 'date',
      description: 'The moment the countdown ends.',
    },
    label: { control: 'text' },
    onExpire: { action: 'expired' },
  },
} satisfies Meta<typeof CountdownTimer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CustomLabel: Story = {
  args: {
    label: 'Flash sale ends in',
    expiresAt: new Date(Date.now() + 90 * 60 * 1000),
  },
};

export const Expired: Story = {
  args: {
    label: 'Offer expired',
    expiresAt: new Date(Date.now() - 1000),
  },
};
