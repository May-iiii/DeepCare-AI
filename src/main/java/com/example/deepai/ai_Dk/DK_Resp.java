package com.example.deepai.ai_Dk;

import java.util.List;

public class DK_Resp {
    public String id;
    public String object;
    public int created;
    public String model;
    public String system_fingerprint;
    public List<Choices> choices;

    //Choices数组集合类
    public class Choices {
        public int index;
        public String finish_reason;
        public Message message;
    }




}
