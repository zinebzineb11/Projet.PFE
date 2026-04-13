import React, { useRef, useState } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, 
  FlatList, Animated, PanResponder, Dimensions 
} from 'react-native';
import { COLORS } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * ChatBubble renders a single message with optional quick reply buttons.
 * Buttons are disabled after one is clicked to prevent double-send.
 */
const ChatBubble = ({ item, sendMessage }) => {
  const [buttonsDisabled, setButtonsDisabled] = useState(false);

  const handleQuickReply = (qr) => {
    setButtonsDisabled(true);
    // Support both {label, value} objects and plain strings
    const value = typeof qr === 'object' ? qr.value : qr;
    sendMessage(value);
  };

  const hasReplies = item.quick_replies && item.quick_replies.length > 0;

  return (
    <View style={[styles.msgWrapper, item.sender === 'user' ? styles.userWrapper : styles.botWrapper]}>
      <View style={[styles.msgBubble, item.sender === 'user' ? styles.userBubble : styles.botBubble]}>
        <Text style={item.sender === 'user' ? styles.userText : styles.botText}>
          {item.text}
        </Text>
      </View>

      {item.sender === 'bot' && hasReplies && (
        <View style={styles.quickRepliesContainer}>
          {item.quick_replies.map((qr, idx) => {
            const label = typeof qr === 'object' ? qr.label : qr;
            return (
              <TouchableOpacity
                key={idx}
                style={[styles.quickReplyBtn, buttonsDisabled && styles.quickReplyBtnDisabled]}
                onPress={() => handleQuickReply(qr)}
                disabled={buttonsDisabled}
              >
                <Text style={[styles.quickReplyText, buttonsDisabled && styles.quickReplyTextDisabled]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

export const ChatAssistant = ({ 
  isChatOpen, setIsChatOpen, messages, inputText, setInputText, 
  sendMessage, isLoading, sendFeedback 
}) => {
  const flatListRef = useRef(null);
  
  const pan = useRef(new Animated.ValueXY({ x: SCREEN_WIDTH - 85, y: SCREEN_HEIGHT - 180 })).current;
  const isMoved = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: () => {
        isMoved.current = false;
        pan.setOffset({ x: pan.x._value, y: pan.y._value });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (evt, gestureState) => {
        isMoved.current = true;
        Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false })(evt, gestureState);
      },
      onPanResponderRelease: (evt, gestureState) => {
        pan.flattenOffset();
        if (!isMoved.current || (Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5)) {
          setIsChatOpen(true);
        }
      }
    })
  ).current;

  if (!isChatOpen) {
    return (
      <Animated.View 
        style={[styles.fabContainer, { transform: pan.getTranslateTransform() }]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity 
          activeOpacity={0.9} 
          style={styles.fab}
          onPress={() => setIsChatOpen(true)}
        >
          <Text style={styles.fabIcon}>🤖</Text>
          <View style={styles.fabBadge} />
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <View style={styles.chatOverlay}>
      <View style={styles.chatHeader}>
        <View style={styles.chatHeaderLeft}>
          <View style={styles.avatarMini}>
            <Text style={{ fontSize: 20 }}>🤖</Text>
          </View>
          <View>
            <Text style={styles.chatHeaderName}>Assistant Max it</Text>
            <Text style={styles.chatHeaderStatus}>
              {isLoading ? 'En train d\'écrire...' : 'En ligne'}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => setIsChatOpen(false)} style={styles.closeBtn}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={({ item }) => (
          <ChatBubble item={item} sendMessage={sendMessage} />
        )}
        keyExtractor={item => item.id}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        style={styles.chatList}
        contentContainerStyle={{ paddingVertical: 20 }}
      />

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Posez votre question ici..."
          placeholderTextColor={COLORS.textMuted}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity 
          style={[styles.sendBtn, !inputText.trim() && { backgroundColor: COLORS.gray }]} 
          onPress={sendMessage}
          disabled={!inputText.trim() || isLoading}
        >
          <Text style={[styles.sendIcon, !inputText.trim() && { color: COLORS.textMuted }]}>➔</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  fabContainer: { position: 'absolute', left: 0, top: 0, zIndex: 999 },
  fab: {
    backgroundColor: COLORS.black, width: 70, height: 70, borderRadius: 35,
    justifyContent: 'center', alignItems: 'center', elevation: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 10, borderWidth: 3, borderColor: COLORS.orange
  },
  fabIcon: { fontSize: 30 },
  fabBadge: { position: 'absolute', top: 5, right: 5, width: 14, height: 14, backgroundColor: COLORS.green, borderRadius: 7, borderWidth: 2, borderColor: COLORS.white },

  chatOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: '85%',
    backgroundColor: COLORS.white, borderTopLeftRadius: 40, borderTopRightRadius: 40,
    elevation: 25, shadowColor: '#000', shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.2, shadowRadius: 20, zIndex: 1000, overflow: 'hidden'
  },
  chatHeader: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 25, paddingVertical: 20, backgroundColor: COLORS.black
  },
  chatHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  avatarMini: { width: 45, height: 45, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  chatHeaderName: { fontWeight: 'bold', fontSize: 18, color: COLORS.white },
  chatHeaderStatus: { fontSize: 12, color: COLORS.orange, marginTop: 2 },
  closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  closeIcon: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },

  chatList: { flex: 1, paddingHorizontal: 20 },
  msgWrapper: { marginBottom: 20, maxWidth: '82%' },
  userWrapper: { alignSelf: 'flex-end' },
  botWrapper: { alignSelf: 'flex-start' },
  msgBubble: { padding: 18, borderRadius: 24 },
  userBubble: { backgroundColor: COLORS.orange, borderBottomRightRadius: 4 },
  botBubble: { backgroundColor: COLORS.lightGray, borderBottomLeftRadius: 4 },
  userText: { color: COLORS.white, fontSize: 15, fontWeight: '600' },
  botText: { color: COLORS.textDark, fontSize: 15, lineHeight: 22 },

  inputArea: { 
    flexDirection: 'row', padding: 20, alignItems: 'center', 
    borderTopWidth: 1, borderTopColor: COLORS.borderGray, 
    backgroundColor: COLORS.white, paddingBottom: 35
  },
  input: { flex: 1, height: 60, backgroundColor: COLORS.lightGray, borderRadius: 30, paddingHorizontal: 25, fontSize: 15, color: COLORS.black },
  sendBtn: { 
    width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.black, 
    justifyContent: 'center', alignItems: 'center', marginLeft: 15
  },
  sendIcon: { color: COLORS.orange, fontSize: 24, fontWeight: 'bold' },

  // Quick Replies — black and white, 2 per row, disabled state
  quickRepliesContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, paddingLeft: 5 },
  quickReplyBtn: { 
    borderWidth: 1,
    borderColor: '#1A1A1A',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    margin: 4,
    backgroundColor: '#FFFFFF',
    minWidth: '45%',
  },
  quickReplyBtnDisabled: {
    borderColor: '#AAAAAA',
    backgroundColor: '#F8F8F8',
  },
  quickReplyText: { 
    color: '#1A1A1A',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  quickReplyTextDisabled: {
    color: '#AAAAAA',
  },
});
