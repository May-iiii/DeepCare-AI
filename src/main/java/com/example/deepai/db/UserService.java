package com.example.deepai.db;

import com.example.deepai.db.bean.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 用户表信息服务类
 */

@Service
public class UserService {
    //@Autowired自动注入依赖对象，在容器内找到匹配的bean，自动塞到这个字段
    @Autowired
    private UserMapper userMapper;

    //根据id号获取某个用户表信息
    public User getUser(int id) {
        return userMapper.getUser(id);
    }

    //获取全部用户表里面的信息
    public List<User> getAllUsers() {
        return userMapper.getAllUsers();
    }

    //增加一个新的用户表数据
    public int insertUser(User user) {
        return userMapper.insertUser(user);
    }

    //根据账号名来查询用户表信息
    public User getUserByName(String username) {
        System.out.println("登录账号查询：" + username);
        return userMapper.getUserByUsername(username);
    }

    //根据用户名获取用户信息
    public User getUserName(String username) {
        return userMapper.getUserName(username);
    }

}
