import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Book } from '@shared/types';
import { renderWithProviders } from './testUtils';
import { ListPage } from '../src/routes/ListPage';
import * as api from '../src/lib/api';

vi.mock('../src/lib/api', () => ({
  getBooks: vi.fn(),
  createBook: vi.fn(),
  updateBookStatus: vi.fn(),
  ApiRequestError: class ApiRequestError extends Error {},
}));

function book(over: Partial<Book> & Pick<Book, 'id'>): Book {
  return {
    title: `Title ${over.id}`,
    author: `Author ${over.id}`,
    status: 'want_to_read',
    createdAt: '2026-08-30T10:00:00.000Z',
    updatedAt: '2026-08-30T10:00:00.000Z',
    ...over,
  };
}

const getBooks = vi.mocked(api.getBooks);
const updateBookStatus = vi.mocked(api.updateBookStatus);

beforeEach(() => {
  getBooks.mockReset();
  updateBookStatus.mockReset();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('ListPage', () => {
  it('renders one row per book with the human status label', async () => {
    getBooks.mockResolvedValue([
      book({ id: '1', title: 'Dune', status: 'reading' }),
      book({ id: '2', title: 'Piranesi', status: 'done' }),
    ]);
    renderWithProviders(<ListPage />);

    expect(await screen.findByText('Dune')).toBeInTheDocument();
    expect(screen.getByText('Piranesi')).toBeInTheDocument();

    const duneStatus = screen.getByRole('combobox', { name: /status for dune/i });
    expect(duneStatus).toHaveValue('reading');
    // The option the user reads is the label, not the slug.
    expect(screen.getAllByRole('option', { name: 'reading' }).length).toBeGreaterThan(0);
    expect(screen.queryByText('want_to_read')).not.toBeInTheDocument();
  });

  it('filters the list when a status tab is clicked', async () => {
    getBooks.mockResolvedValue([
      book({ id: '1', title: 'Dune', status: 'reading' }),
      book({ id: '2', title: 'Piranesi', status: 'done' }),
      book({ id: '3', title: 'Solaris', status: 'want_to_read' }),
    ]);
    renderWithProviders(<ListPage />);
    await screen.findByText('Dune');

    await userEvent.click(screen.getByRole('tab', { name: 'reading' }));

    expect(screen.getByText('Dune')).toBeInTheDocument();
    expect(screen.queryByText('Piranesi')).not.toBeInTheDocument();
    expect(screen.queryByText('Solaris')).not.toBeInTheDocument();
  });

  it('shows the first-run empty state when there are no books', async () => {
    getBooks.mockResolvedValue([]);
    renderWithProviders(<ListPage />);

    expect(
      await screen.findByText('Your reading list is empty — add your first book.'),
    ).toBeInTheDocument();
  });

  it('shows a status-specific empty state when the filter matches nothing', async () => {
    getBooks.mockResolvedValue([book({ id: '1', title: 'Dune', status: 'reading' })]);
    renderWithProviders(<ListPage />, { books: { filter: 'done' } });

    expect(await screen.findByText('No books marked "done" yet.')).toBeInTheDocument();
  });

  it('surfaces a load error', async () => {
    getBooks.mockRejectedValue(new Error('Could not reach the server.'));
    renderWithProviders(<ListPage />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Could not reach the server.');
  });

  it('changes a book status through the row control', async () => {
    getBooks.mockResolvedValue([book({ id: '1', title: 'Dune', status: 'want_to_read' })]);
    updateBookStatus.mockResolvedValue(
      book({ id: '1', title: 'Dune', status: 'reading', updatedAt: '2026-08-30T12:00:00.000Z' }),
    );
    renderWithProviders(<ListPage />);
    await screen.findByText('Dune');

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: /status for dune/i }),
      'reading',
    );

    expect(updateBookStatus).toHaveBeenCalledWith('1', 'reading');
    expect(
      await screen.findByRole('combobox', { name: /status for dune/i }),
    ).toHaveValue('reading');
  });
});
