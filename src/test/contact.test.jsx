import React from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const send = vi.fn();
vi.mock('@emailjs/browser', () => ({ default: { send } }));

async function open(props) {
  vi.resetModules();
  const { default: ContactForm } = await import('../components/ContactForm');
  render(<ContactForm {...props} />);
  return userEvent.setup();
}

async function fill(user) {
  await user.type(screen.getByLabelText('Name'), 'Asha Patel');
  await user.type(screen.getByLabelText('Email'), 'asha@example.com');
  await user.type(screen.getByLabelText('Message'), 'Can we do a family shoot in spring?');
}

beforeEach(() => {
  vi.stubEnv('REACT_APP_EMAILJS_SERVICE_ID', 's');
  vi.stubEnv('REACT_APP_EMAILJS_TEMPLATE_ID', 't');
  vi.stubEnv('REACT_APP_EMAILJS_PUBLIC_KEY', 'k');
  send.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

it('explains what is missing and moves to the first problem', async () => {
  const user = await open();
  await user.click(screen.getByRole('button', { name: 'Send message' }));
  expect(screen.getByText('Enter your name.')).toBeVisible();
  expect(screen.getByLabelText('Name')).toHaveFocus();
  expect(send).not.toHaveBeenCalled();
});

it('sends the message with the session type', async () => {
  send.mockResolvedValue({});
  const user = await open();
  await fill(user);
  await user.selectOptions(screen.getByLabelText("What's it about?"), 'Family session');
  await user.click(screen.getByRole('button', { name: 'Send message' }));
  expect(await screen.findByText('Message sent.')).toBeVisible();
  expect(send.mock.calls[0][2]).toMatchObject({ from_name: 'Asha Patel', from_email: 'asha@example.com', message: expect.stringContaining('About: Family session') });
});

it('includes a link to the photo being asked about', async () => {
  send.mockResolvedValue({});
  const user = await open({ photoId: 'dsc08828-ogpu0h' });
  expect(screen.getByText('Dusk, With Teeth')).toBeVisible();
  await fill(user);
  await user.click(screen.getByRole('button', { name: 'Send message' }));
  await screen.findByText('Message sent.');
  expect(send.mock.calls[0][2].message).toContain('https://photofy.me/albums/wildlife/dsc08828-ogpu0h');
});

it('keeps the message and offers email when sending fails', async () => {
  send.mockRejectedValue(new Error('down'));
  const user = await open();
  await fill(user);
  await user.click(screen.getByRole('button', { name: 'Send message' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('bdesai2@gmail.com');
  expect(screen.getByLabelText('Message')).toHaveValue('Can we do a family shoot in spring?');
});
