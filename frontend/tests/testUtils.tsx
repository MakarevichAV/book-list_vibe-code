import type { ReactElement, ReactNode } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { makeStore, type AppStore } from '../src/store';
import { initialState, type BooksState } from '../src/features/books/booksSlice';

interface Options {
  books?: Partial<BooksState>;
  route?: string;
}

export function renderWithProviders(
  ui: ReactElement,
  { books, route = '/' }: Options = {},
): { store: AppStore } & ReturnType<typeof render> {
  const store = makeStore({ books: { ...initialState, ...books } });
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
      </Provider>
    );
  }
  return { store, ...render(ui, { wrapper: Wrapper }) };
}
