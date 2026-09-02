import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Book } from '@shared/types';
import { renderWithProviders } from './testUtils';
import { AddBookPage } from '../src/routes/AddBookPage';
import * as api from '../src/lib/api';

const navigateSpy = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => navigateSpy };
});

vi.mock('../src/lib/api', () => ({
  getBooks: vi.fn(),
  createBook: vi.fn(),
  updateBookStatus: vi.fn(),
  ApiRequestError: class ApiRequestError extends Error {
    fields?: Record<string, string>;
    constructor(message: string, fields?: Record<string, string>) {
      super(message);
      this.name = 'ApiRequestError';
      this.fields = fields;
    }
  },
}));

const createBook = vi.mocked(api.createBook);
const { ApiRequestError } = api;

function madeBook(over: Partial<Book> = {}): Book {
  return {
    id: '1',
    title: 'Dune',
    author: 'Frank Herbert',
    status: 'want_to_read',
    createdAt: '2026-08-30T10:00:00.000Z',
    updatedAt: '2026-08-30T10:00:00.000Z',
    ...over,
  };
}

beforeEach(() => {
  navigateSpy.mockReset();
  createBook.mockReset();
});
afterEach(() => vi.clearAllMocks());

describe('AddBookPage', () => {
  it('blocks submit and shows a field error when the title is empty', async () => {
    renderWithProviders(<AddBookPage />);

    await userEvent.type(screen.getByLabelText('Author'), 'Frank Herbert');
    await userEvent.click(screen.getByRole('button', { name: 'Add to list' }));

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(createBook).not.toHaveBeenCalled();
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('submits a valid book and navigates back to the list', async () => {
    createBook.mockResolvedValue(madeBook());
    renderWithProviders(<AddBookPage />);

    await userEvent.type(screen.getByLabelText('Title'), 'Dune');
    await userEvent.type(screen.getByLabelText('Author'), 'Frank Herbert');
    await userEvent.click(screen.getByRole('radio', { name: 'reading' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add to list' }));

    expect(createBook).toHaveBeenCalledWith({
      title: 'Dune',
      author: 'Frank Herbert',
      status: 'reading',
    });
    expect(navigateSpy).toHaveBeenCalledWith('/');
  });

  it('shows a server error and stays on the page when the request fails', async () => {
    createBook.mockRejectedValue(new Error('Title is required.'));
    renderWithProviders(<AddBookPage />);

    await userEvent.type(screen.getByLabelText('Title'), 'X');
    await userEvent.type(screen.getByLabelText('Author'), 'Y');
    await userEvent.click(screen.getByRole('button', { name: 'Add to list' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Title is required.');
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('maps backend field errors onto the corresponding form fields (SC-006)', async () => {
    createBook.mockRejectedValue(
      new ApiRequestError('Some fields are invalid.', {
        title: 'Title must be at most 300 characters.',
        author: 'Author is required.',
      }),
    );
    renderWithProviders(<AddBookPage />);

    await userEvent.type(screen.getByLabelText('Title'), 'A valid-looking title');
    await userEvent.type(screen.getByLabelText('Author'), 'A valid-looking author');
    await userEvent.click(screen.getByRole('button', { name: 'Add to list' }));

    expect(
      await screen.findByText('Title must be at most 300 characters.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Author is required.')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveAttribute('aria-invalid', 'true');
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
