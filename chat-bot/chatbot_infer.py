# chatbot_infer.py
import sys
import torch
from toy_chatbot import SimpleTokenizer, TinyTransformerLM, generate

if len(sys.argv) < 2:
    print("No message provided")
    sys.exit(1)

message = sys.argv[1]
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Load saved model
checkpoint = torch.load("F:\\home-master\\chat-bot\\chatbot_model.pt", map_location=device)
tok = SimpleTokenizer()
tok.word2idx = checkpoint["tokenizer"]
tok.idx2word = {i:w for w,i in tok.word2idx.items()}

model = TinyTransformerLM(tok.vocab_size).to(device)
model.load_state_dict(checkpoint["model"])
model.eval()

reply = generate(model, tok, message, device)
print(reply)
