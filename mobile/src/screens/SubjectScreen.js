import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import useSubjectStore from '../store/useSubjectStore';

const COLOR_OPTIONS = [
  '#E74C3C', '#3498DB', '#2ECC71', '#F39C12',
  '#9B59B6', '#1ABC9C', '#E67E22', '#34495E',
  '#E91E63', '#00BCD4', '#FF9800', '#795548',
];

export default function SubjectScreen({ navigation }) {
  const { subjects, fetchSubjects, addSubject, updateSubject, deleteSubject } = useSubjectStore();
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(COLOR_OPTIONS[0]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAdd = async () => {
    const name = newName.trim();
    if (!name) {
      Alert.alert('提示', '请输入科目名称');
      return;
    }

    // 检查重名
    if (subjects.some(s => s.name === name)) {
      Alert.alert('提示', '该科目已存在');
      return;
    }

    try {
      await addSubject(name, newColor);
      setNewName('');
      setNewColor(COLOR_OPTIONS[0]);
    } catch (error) {
      Alert.alert('错误', error.message || '添加失败');
    }
  };

  const handleDelete = (subject) => {
    if (subject.category === 'preset') {
      Alert.alert('提示', '预设科目不能删除');
      return;
    }

    Alert.alert(
      '确认删除',
      `删除科目"${subject.name}"后，该科目下的所有任务也会被删除。确定要删除吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSubject(subject.id);
            } catch (error) {
              Alert.alert('错误', error.message || '删除失败');
            }
          },
        },
      ]
    );
  };

  const startEdit = (subject) => {
    setEditingId(subject.id);
    setEditName(subject.name);
    setEditColor(subject.color);
  };

  const handleSaveEdit = async () => {
    const name = editName.trim();
    if (!name) {
      Alert.alert('提示', '科目名称不能为空');
      return;
    }

    try {
      await updateSubject(editingId, { name, color: editColor });
      setEditingId(null);
    } catch (error) {
      Alert.alert('错误', error.message || '保存失败');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const renderSubject = ({ item }) => {
    const isEditing = editingId === item.id;
    const isPreset = item.category === 'preset';

    if (isEditing) {
      return (
        <View style={styles.editCard}>
          <TextInput
            style={styles.editInput}
            value={editName}
            onChangeText={setEditName}
            autoFocus
          />
          <View style={styles.colorRow}>
            {COLOR_OPTIONS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  editColor === color && styles.colorOptionActive,
                ]}
                onPress={() => setEditColor(color)}
              />
            ))}
          </View>
          <View style={styles.editButtons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={cancelEdit}>
              <Text style={styles.cancelBtnText}>取消</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit}>
              <Text style={styles.saveBtnText}>保存</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.subjectCard}>
        <View style={styles.subjectLeft}>
          <View style={[styles.colorDot, { backgroundColor: item.color }]} />
          <Text style={styles.subjectName}>{item.name}</Text>
          {isPreset && (
            <View style={styles.presetBadge}>
              <Text style={styles.presetText}>预设</Text>
            </View>
          )}
        </View>
        <View style={styles.subjectActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => startEdit(item)}
          >
            <Ionicons name="pencil-outline" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
          {!isPreset && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={18} color={COLORS.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>科目管理</Text>
        <View style={styles.navBtn} />
      </View>

      {/* 添加科目 */}
      <View style={styles.addSection}>
        <View style={styles.addRow}>
          <TextInput
            style={styles.addInput}
            value={newName}
            onChangeText={setNewName}
            placeholder="输入新科目名称"
            placeholderTextColor={COLORS.textLight}
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
            <Ionicons name="add" size={24} color={COLORS.surface} />
          </TouchableOpacity>
        </View>
        <View style={styles.colorRow}>
          {COLOR_OPTIONS.map((color) => (
            <TouchableOpacity
              key={color}
              style={[
                styles.colorOption,
                { backgroundColor: color },
                newColor === color && styles.colorOptionActive,
              ]}
              onPress={() => setNewColor(color)}
            />
          ))}
        </View>
      </View>

      {/* 科目列表 */}
      <FlatList
        data={subjects}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderSubject}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  navBtn: {
    padding: 6,
    width: 36,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
  },
  addSection: {
    backgroundColor: COLORS.surface,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  addRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  addInput: {
    flex: 1,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorOption: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionActive: {
    borderColor: COLORS.text,
    transform: [{ scale: 1.15 }],
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  subjectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  subjectLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  subjectName: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  presetBadge: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: COLORS.primary + '15',
    borderRadius: 4,
  },
  presetText: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: '600',
  },
  subjectActions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionBtn: {
    padding: 8,
  },
  editCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
  },
  editInput: {
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 12,
  },
  editButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 12,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceVariant,
  },
  cancelBtnText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
  },
  saveBtnText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '600',
  },
});
