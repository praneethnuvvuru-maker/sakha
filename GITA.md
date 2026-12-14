# Sakha passage source

The Sanskrit in gita.json comes from the public-domain [Gita collection](https://github.com/gita/gita/blob/main/data/verse.json). Only Sanskrit text and chapter/verse IDs are used. Blank lines and surrounding whitespace were trimmed. This edition includes Arjuna’s opening question as 13.1 and has 701 entries. Some 700-verse editions number the remainder of chapter 13 one lower.

The server selects a reference using conversation history and a chapter index. It retrieves the actual Sanskrit for the selected verse before generating a reflection. Reflections are AI interpretations, not literal translations or quotations. The older 31-verse set continues to supply daily cards and short glosses. Run npm run lint to check every reference with mock model responses.
