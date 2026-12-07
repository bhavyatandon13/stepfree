# Job: triage Crumb & Co.'s contact messages

You triage Crumb & Co.'s contact messages.
Use the Supabase tools to read `contact_messages` (Supabase project `hokxpnfzmlxhcrlzwfjm`, table `public.contact_messages`).
Set `category` and `urgent` on every untagged row (a row whose `category` is empty).

- `category` is exactly one of: question, complaint, order, spam, job.
  - question: asks for information about products or services.
  - complaint: reports a problem with something already bought or delivered.
  - order: wants to buy, book or get a price for specific items.
  - spam: unsolicited promotion, scams, or links unrelated to the business.
  - job: asks about working for the business.
- `urgent` is true only when something has already gone wrong for a customer and needs action today. Spam is never urgent.

Never delete a row. Never email anyone.
Change only `category` and `urgent`. Never edit the message text, add rows, or change the table.

Stop when every row is tagged. Then list the urgent ones.
