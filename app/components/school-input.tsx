import type { InputHTMLAttributes } from "react";
import { SUGGESTED_SCHOOL } from "~/shared/constants";
import { Input } from "./ui";

/**
 * Free-text school field with one suggested value offered via a native
 * datalist. The member can still type any other school name.
 */
export function SchoolInput({
  id = "school",
  invalid,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  const listId = `${id}-suggestions`;
  return (
    <>
      <Input
        id={id}
        name="school"
        list={listId}
        placeholder="نام مدرسه"
        invalid={invalid}
        {...props}
      />
      <datalist id={listId}>
        <option value={SUGGESTED_SCHOOL} />
      </datalist>
    </>
  );
}
