package com.example.deepai.db;

import com.example.deepai.db.bean.User;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 用户表的数据库桥接口
 */
@Mapper
public interface UserMapper {
    //用到了MyBatis的库，实现工具库
    @Select("SELECT * FROM user where id=#{id}")
    User getUser(int id);

    @Select("SELECT * FROM user")
    List<User> getAllUsers();

    @Select("SELECT * FROM user where username = #{username}")
    User getUserName(String username);

    //增加数据表
    @Insert("INSERT INTO user" +
            "(username,password,name,sex,phone,userType,registrationTime,lastLoginTime)"
            +"VALUES"
            +"(#{username},#{password},#{name},#{sex},#{phone},#{userType},#{registrationTime},#{lastLoginTime})")
    @Options(useGeneratedKeys = true,keyProperty = "id") //@Options专门用来拿回数据库自动生成的主键，把数据库生成的主键值回写到参数对象的id字段里
    int insertUser(User user);

    //用作检查登录的sql接口
    @Select("SELECT * FROM user where username = #{username}")
    User getUserByUsername(String username);

}
