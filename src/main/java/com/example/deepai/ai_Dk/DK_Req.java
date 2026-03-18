package com.example.deepai.ai_Dk;

import java.util.List;
//{"model":"deepseek-chat","messages":[{"role":"user","content":"ÄãºÃ"}],"stream":false}
public class DK_Req {
    public String model;
    public List<Message> messages;
    public boolean stream;

    public static class Message {
        public String role;
        public String content;
    }



    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public List<Message> getMessages() {
        return messages;
    }

    public void setMessages(List<Message> messages) {
        this.messages = messages;
    }

    public boolean isStream() {
        return stream;
    }

    public void setStream(boolean stream) {
        this.stream = stream;
    }
}

