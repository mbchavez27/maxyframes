/** Async/UI state as a discriminated union: loading, error and data can never coexist. */
export type Remote<T> =
	| { readonly status: 'loading' }
	| { readonly status: 'error'; readonly message: string }
	| { readonly status: 'success'; readonly data: T };
