import { useFetcher } from "react-router";

type SubmitData = Record<string, unknown>;

type JsonFetcherResult<T> = {
  fetcher: ReturnType<typeof useFetcher<T>>;
  submit: (data: SubmitData, action?: string) => void;
};

/**
 * Submits JSON to the current route (or an explicit action) so server actions
 * receive a typed object instead of form-encoded strings.
 */
export function useJsonFetcher<T = unknown>(): JsonFetcherResult<T> {
  const fetcher = useFetcher<T>();

  function submit(data: SubmitData, action?: string) {
    fetcher.submit(data as never, {
      method: "post",
      encType: "application/json",
      ...(action ? { action } : {}),
    });
  }

  return { fetcher, submit };
}
