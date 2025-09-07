# toy_chatbot.py
import math
import torch
import torch.nn as nn
import torch.nn.functional as F

class SimpleTokenizer:
    def __init__(self):
        self.word2idx = {"<PAD>":0,"<UNK>":1,"<BOS>":2,"<EOS>":3,"<USR>":4,"<BOT>":5}
        self.idx2word = {i:w for w,i in self.word2idx.items()}

    def build_vocab(self, texts):
        idx = len(self.word2idx)
        for t in texts:
            for w in t.lower().split():
                if w not in self.word2idx:
                    self.word2idx[w] = idx
                    self.idx2word[idx] = w
                    idx += 1

    def encode(self, text):
        return [self.word2idx.get(w,1) for w in text.lower().split()]

    def decode(self, ids):
        return " ".join(self.idx2word.get(i,"<UNK>") for i in ids)

    @property
    def vocab_size(self):
        return len(self.word2idx)

class PositionalEncoding(nn.Module):
    def __init__(self, d_model, max_len=500):
        super().__init__()
        pe = torch.zeros(max_len, d_model)
        position = torch.arange(0, max_len).unsqueeze(1)
        div_term = torch.exp(torch.arange(0, d_model, 2) * (-math.log(10000.0) / d_model))
        pe[:, 0::2] = torch.sin(position * div_term)
        pe[:, 1::2] = torch.cos(position * div_term)
        self.register_buffer('pe', pe)

    def forward(self, x):
        return self.pe[:x.size(0)].unsqueeze(1)

class TinyTransformerLM(nn.Module):
    def __init__(self, vocab_size, d_model=128, nhead=4, num_layers=2):
        super().__init__()
        self.embed = nn.Embedding(vocab_size, d_model)
        self.pos_enc = PositionalEncoding(d_model)
        layer = nn.TransformerEncoderLayer(d_model, nhead, 256)
        self.transformer = nn.TransformerEncoder(layer, num_layers)
        self.fc = nn.Linear(d_model, vocab_size)

    def forward(self, src):
        x = self.embed(src) * math.sqrt(self.embed.embedding_dim)
        x = x + self.pos_enc(x)
        mask = torch.triu(torch.ones(src.size(0), src.size(0)) * float('-inf'), diagonal=1)
        x = self.transformer(x, mask=mask)
        return self.fc(x)

@torch.no_grad()
def generate(model, tokenizer, prompt, device, max_new_tokens=30):
    seq = [tokenizer.word2idx["<USR>"]] + tokenizer.encode(prompt) + [tokenizer.word2idx["<BOT>"]]
    for _ in range(max_new_tokens):
        inp = torch.tensor(seq, dtype=torch.long, device=device).unsqueeze(1)
        logits = model(inp)
        next_id = logits[-1,0].argmax().item()
        seq.append(next_id)
        if next_id == tokenizer.word2idx["<EOS>"]:
            break
    # extract bot reply
    try:
        bot_index = seq.index(tokenizer.word2idx["<BOT>"])
        reply_tokens = seq[bot_index+1:]
    except ValueError:
        reply_tokens = seq
    if tokenizer.word2idx["<EOS>"] in reply_tokens:
        reply_tokens = reply_tokens[:reply_tokens.index(tokenizer.word2idx["<EOS>"])]
    return tokenizer.decode(reply_tokens)
