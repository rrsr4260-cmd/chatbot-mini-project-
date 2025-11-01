from flask import Flask, render_template, request, jsonify
import json, random, os, difflib, time

app = Flask(__name__)

file_path = os.path.join(os.path.dirname(__file__), 'intents.json')
with open(file_path, 'r', encoding='utf-8') as f:
    data = json.load(f)


user_name = ""

def chatbot_response(user_input):
    global user_name
    user_input = user_input.lower()

    
    if user_name == "":
        user_name = user_input.title()
        return f"Nice to meet you, {user_name}! 😄 What do you want to know today?"

    for intent in data.get("intents", []):
        for pattern in intent.get("patterns", []):
            seq = difflib.SequenceMatcher(None, user_input, pattern.lower())
            if seq.ratio() > 0.6:
                response = random.choice(intent["responses"])
                return response.replace("{name}", user_name)
    return random.choice(data["intents"][-1]["responses"])

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/get', methods=['POST'])
def get_bot_response():
    user_input = request.form['msg']
    time.sleep(1)
    reply = chatbot_response(user_input)
    return jsonify({"response": reply})

if __name__ == '__main__':
    app.run(debug=True)
