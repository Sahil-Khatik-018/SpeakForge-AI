/** Turns a failed request into { field, message }, so the message can sit under the right input. */
export const readFormError = (err, fallback = "Something went wrong. Please try again.") => ({
  field: err?.response?.data?.field || "form",
  message: err?.response?.data?.message || fallback,
});
