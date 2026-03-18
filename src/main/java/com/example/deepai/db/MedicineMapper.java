package com.example.deepai.db;

import com.example.deepai.db.bean.Medicine;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface MedicineMapper {

    /**
     * 查询所有药品
     */
    @Select("SELECT * FROM medicine ORDER BY medicine_id DESC")
    List<Medicine> selectAllMedicines();

    /**
     * 根据ID查询药品
     */
    @Select("SELECT * FROM medicine WHERE medicine_id = #{medicineId}")
    Medicine selectMedicineById(Integer medicineId);

    /**
     * 根据药品名称搜索（模糊匹配）
     */
    @Select("SELECT * FROM medicine WHERE generic_name LIKE CONCAT('%', #{name}, '%') ORDER BY medicine_id DESC")
    List<Medicine> selectMedicinesByName(String name);

    /**
     * 添加药品
     */
    @Insert("INSERT INTO medicine (generic_name, indication, contraindication, dosage, interaction) " +
            "VALUES (#{generic_name}, #{indication}, #{contraindication}, #{dosage}, #{interaction})")
    @Options(useGeneratedKeys = true, keyProperty = "medicine_id")
    int insertMedicine(Medicine medicine);

    /**
     * 更新药品信息
     */
    @Update("UPDATE medicine SET " +
            "generic_name = #{generic_name}, " +
            "indication = #{indication}, " +
            "contraindication = #{contraindication}, " +
            "dosage = #{dosage}, " +
            "interaction = #{interaction} " +
            "WHERE medicine_id = #{medicine_id}")
    int updateMedicine(Medicine medicine);

    /**
     * 删除药品
     */
    @Delete("DELETE FROM medicine WHERE medicine_id = #{medicineId}")
    int deleteMedicine(Integer medicineId);

    /**
     * 获取药品总数
     */
    @Select("SELECT COUNT(*) FROM medicine")
    int countMedicines();

    /**
     * 分页查询药品
     */
    @Select("SELECT * FROM medicine ORDER BY medicine_id DESC LIMIT #{size} OFFSET #{offset}")
    List<Medicine> selectMedicinesByPage(@Param("offset") int offset, @Param("size") int size);
}